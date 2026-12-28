# CSM3313 IoT Campus Environmental Monitoring System
# Raspberry Pi Pico 2 W - MicroPython (Thonny). Backend: ThingSpeak.
#
# Every cycle:
#   1. Count anemometer pulses for WIND_SAMPLE_S seconds
#   2. Read AHT30 (temperature, humidity) and BMP280 (pressure)
#   3. Wi-Fi on -> send to ThingSpeak (plus any readings buffered during an outage) -> Wi-Fi off
#   4. Sleep until the next cycle
#
# Wiring (I2C bus shared by both sensors):
#   3V3 (pin 36) -> VCC of AHT30 and BMP280
#   GND (pin 38) -> GND of AHT30 and BMP280
#   GP4 (pin 6)  -> SDA of AHT30 and BMP280
#   GP5 (pin 7)  -> SCL of AHT30 and BMP280
#   GP15         -> A3144 Hall sensor output (anemometer)
#
# ThingSpeak fields (must match the dashboard):
#   field1 temperature °C | field2 humidity %RH | field3 pressure hPa | field4 wind m/s
#   field5 wind rpm | field6 battery V | field7 Wi-Fi RSSI dBm
#
# secrets.py on the Pico (never upload it to GitHub):
#   WIFI_SSID = "..."
#   WIFI_PASSWORD = "..."
#   THINGSPEAK_WRITE_KEY = "..."

import time
import struct
import network
import machine
import urequests
import ntptime
import secrets

# ---------------- Settings ----------------
DEBUG = True               # True: every 60 s, no deep power saving (for testing at your desk)
                           # False: every 10 min with light sleep (for deployment)
INTERVAL_S = 60 if DEBUG else 600
WIND_SAMPLE_S = 30         # seconds of anemometer counting per cycle
HALL_PIN = 15
MAGNETS_PER_REV = 1
WIND_FACTOR = 0.0          # m/s per RPM -> set AFTER calibration
I2C_SDA, I2C_SCL = 4, 5
BATTERY_ADC_PIN = None     # e.g. 26 if a voltage divider is wired to GP26, else None
BATTERY_DIVIDER = 2.0      # (R1 + R2) / R2 of the divider
MAX_BUFFER = 36            # keep up to 6 hours of readings during a Wi-Fi outage
MAX_SEND_PER_CYCLE = 6     # ThingSpeak free tier: one update per 15 s

THINGSPEAK_URL = "https://api.thingspeak.com/update.json"

led = machine.Pin("LED", machine.Pin.OUT)
wlan = network.WLAN(network.STA_IF)
i2c = machine.I2C(0, sda=machine.Pin(I2C_SDA), scl=machine.Pin(I2C_SCL), freq=100000)


# ---------------- AHT30 driver ----------------
class AHT30:
    ADDR = 0x38

    def __init__(self, i2c):
        self.i2c = i2c
        time.sleep_ms(100)

    def read(self):
        """Returns (temperature_c, humidity_pct)."""
        self.i2c.writeto(self.ADDR, b"\xAC\x33\x00")   # trigger measurement
        time.sleep_ms(85)
        for _ in range(10):
            d = self.i2c.readfrom(self.ADDR, 7)
            if not d[0] & 0x80:                          # bit 7 = busy
                break
            time.sleep_ms(10)
        raw_h = (d[1] << 12) | (d[2] << 4) | (d[3] >> 4)
        raw_t = ((d[3] & 0x0F) << 16) | (d[4] << 8) | d[5]
        humidity = raw_h / 1048576 * 100
        temperature = raw_t / 1048576 * 200 - 50
        return round(temperature, 2), round(humidity, 1)


# ---------------- BMP280 driver ----------------
class BMP280:
    def __init__(self, i2c):
        self.i2c = i2c
        found = i2c.scan()
        self.addr = 0x76 if 0x76 in found else 0x77
        cal = i2c.readfrom_mem(self.addr, 0x88, 24)
        (self.T1, self.T2, self.T3,
         self.P1, self.P2, self.P3, self.P4, self.P5,
         self.P6, self.P7, self.P8, self.P9) = struct.unpack("<HhhHhhhhhhhh", cal)
        i2c.writeto_mem(self.addr, 0xF5, b"\x00")       # config: no filter

    def read(self):
        """Returns pressure in hPa (forced mode = sensor sleeps between readings)."""
        self.i2c.writeto_mem(self.addr, 0xF4, b"\x25")  # temp x1, pressure x1, forced mode
        time.sleep_ms(10)
        d = self.i2c.readfrom_mem(self.addr, 0xF7, 6)
        adc_p = (d[0] << 12) | (d[1] << 4) | (d[2] >> 4)
        adc_t = (d[3] << 12) | (d[4] << 4) | (d[5] >> 4)
        # Compensation formulas from the BMP280 datasheet (floating point version)
        v1 = (adc_t / 16384.0 - self.T1 / 1024.0) * self.T2
        v2 = ((adc_t / 131072.0 - self.T1 / 8192.0) ** 2) * self.T3
        t_fine = v1 + v2
        v1 = t_fine / 2.0 - 64000.0
        v2 = v1 * v1 * self.P6 / 32768.0
        v2 = v2 + v1 * self.P5 * 2.0
        v2 = v2 / 4.0 + self.P4 * 65536.0
        v1 = (self.P3 * v1 * v1 / 524288.0 + self.P2 * v1) / 524288.0
        v1 = (1.0 + v1 / 32768.0) * self.P1
        if v1 == 0:
            return None
        p = 1048576.0 - adc_p
        p = (p - v2 / 4096.0) * 6250.0 / v1
        v1 = self.P9 * p * p / 2147483648.0
        v2 = p * self.P8 / 32768.0
        p = p + (v1 + v2 + self.P7) / 16.0
        return round(p / 100, 2)                         # Pa -> hPa


def init_sensor(cls, name):
    try:
        s = cls(i2c)
        print(name, "ready")
        return s
    except Exception as e:
        print(name, "NOT found:", e)
        return None


aht = init_sensor(AHT30, "AHT30")
bmp = init_sensor(BMP280, "BMP280")


# ---------------- Anemometer (DIY, A3144 Hall sensor) ----------------
pulse_count = 0
last_pulse_ms = 0

def _on_pulse(pin):
    global pulse_count, last_pulse_ms
    now = time.ticks_ms()
    if time.ticks_diff(now, last_pulse_ms) > 5:          # ignore bounce < 5 ms
        pulse_count += 1
        last_pulse_ms = now

hall = machine.Pin(HALL_PIN, machine.Pin.IN, machine.Pin.PULL_UP)


def read_wind():
    global pulse_count
    pulse_count = 0
    hall.irq(trigger=machine.Pin.IRQ_FALLING, handler=_on_pulse)
    time.sleep(WIND_SAMPLE_S)
    hall.irq(handler=None)
    rpm = (pulse_count / MAGNETS_PER_REV) * (60 / WIND_SAMPLE_S)
    return round(rpm, 1), round(rpm * WIND_FACTOR, 2)


def read_battery():
    if BATTERY_ADC_PIN is None:
        return None
    adc = machine.ADC(BATTERY_ADC_PIN)
    raw = sum(adc.read_u16() for _ in range(8)) / 8
    return round(raw / 65535 * 3.3 * BATTERY_DIVIDER, 2)


# ---------------- Wi-Fi ----------------
def wifi_connect(timeout_s=20, attempts=3):
    for attempt in range(1, attempts + 1):
        wlan.active(True)
        if wlan.isconnected():
            return True
        wlan.connect(secrets.WIFI_SSID, secrets.WIFI_PASSWORD)
        start = time.time()
        while time.time() - start < timeout_s:
            if wlan.isconnected():
                print("Wi-Fi connected:", wlan.ifconfig()[0])
                return True
            time.sleep(1)
        print("Wi-Fi attempt", attempt, "failed, status", wlan.status())
        wlan.disconnect()
        wlan.active(False)
        time.sleep(5)
    return False


def wifi_off():
    try:
        wlan.disconnect()
    except Exception:
        pass
    wlan.active(False)


# ---------------- Clock (for timestamps of buffered readings) ----------------
clock_synced = False

def sync_clock():
    global clock_synced
    try:
        ntptime.settime()
        clock_synced = True
    except Exception as e:
        print("NTP failed:", e)


def iso_now():
    t = time.gmtime()
    return "%04d-%02d-%02dT%02d:%02d:%02dZ" % t[:6]


# ---------------- ThingSpeak ----------------
def send_one(reading):
    payload = {"api_key": secrets.THINGSPEAK_WRITE_KEY}
    for k, v in reading.items():
        if v is not None:
            payload[k] = v
    try:
        r = urequests.post(THINGSPEAK_URL, json=payload)
        ok = r.status_code == 200 and r.text.strip() != "0"
        if not ok:
            print("ThingSpeak rejected:", r.status_code, r.text)
        r.close()
        return ok
    except Exception as e:
        print("Send failed:", e)
        return False


# ---------------- Main loop ----------------
buffer = []


def cycle():
    global buffer
    cycle_start = time.time()

    rpm, wind = read_wind()
    temp = hum = pres = None
    try:
        if aht:
            temp, hum = aht.read()
    except Exception as e:
        print("AHT30 read error:", e)
    try:
        if bmp:
            pres = bmp.read()
    except Exception as e:
        print("BMP280 read error:", e)

    reading = {
        "field1": temp, "field2": hum, "field3": pres, "field4": wind,
        "field5": rpm, "field6": read_battery(),
    }
    if clock_synced:
        reading["created_at"] = iso_now()     # keeps the real time if the send is delayed
    print("Reading:", reading)
    buffer.append(reading)
    buffer = buffer[-MAX_BUFFER:]

    if wifi_connect():
        sync_clock()
        buffer[-1]["field7"] = wlan.status("rssi")
        sent = 0
        while buffer and sent < MAX_SEND_PER_CYCLE:
            if sent:
                time.sleep(16)                # ThingSpeak free tier limit: 1 update / 15 s
            if not send_one(buffer[0]):
                break
            buffer.pop(0)
            sent += 1
        print("Sent", sent, "| still buffered", len(buffer))
        led.on(); time.sleep(0.1); led.off()
    else:
        print("No Wi-Fi, buffered", len(buffer))
    wifi_off()

    remaining = max(1, INTERVAL_S - (time.time() - cycle_start))
    if DEBUG:
        time.sleep(remaining)
    else:
        machine.lightsleep(int(remaining * 1000))


time.sleep(3)   # time to press Stop in Thonny before the loop starts
while True:
    try:
        cycle()
    except Exception as e:
        print("Cycle error:", e)
        time.sleep(10)
        machine.reset()
