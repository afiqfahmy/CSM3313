# CSM3313 IoT Campus Environmental Monitoring System
# Raspberry Pi Pico W - MicroPython (open in Thonny, save to the Pico as main.py)
#
# Flow every cycle:
#   1. Measure wind for WIND_SAMPLE_S seconds (count Hall-effect pulses)
#   2. Read AHT30 + BMP280
#   3. Wi-Fi on -> send reading (+ any buffered ones) to Supabase -> Wi-Fi off
#   4. Sleep until the next 10-minute cycle
#
# Put secrets in a separate file secrets.py on the Pico (never on GitHub):
#   WIFI_SSID = "..."
#   WIFI_PASSWORD = "..."
#   SUPABASE_URL = "https://xxxx.supabase.co"
#   SUPABASE_ANON_KEY = "..."
#   DEVICE_KEY = "..."          # same value as CHANGE_ME_DEVICE_SECRET in schema.sql

import time
import network
import machine
import urequests
import ntptime
import secrets

DEVICE_ID = "station-01"
INTERVAL_S = 600            # 10 minutes per reading
WIND_SAMPLE_S = 30          # how long to count anemometer pulses each cycle
HALL_PIN = 15               # A3144 output pin (confirm with hardware member)
MAGNETS_PER_REV = 1         # pulses per full rotation
WIND_FACTOR = 0.0           # m/s per RPM -> fill in AFTER calibration
MAX_BUFFER = 36             # keep up to 6 hours of readings if Wi-Fi is down

ENDPOINT = secrets.SUPABASE_URL + "/rest/v1/readings"
HEADERS = {
    "apikey": secrets.SUPABASE_ANON_KEY,
    "Authorization": "Bearer " + secrets.SUPABASE_ANON_KEY,
    "Content-Type": "application/json",
    "Prefer": "return=minimal",
    "x-device-key": secrets.DEVICE_KEY,
}

wlan = network.WLAN(network.STA_IF)
led = machine.Pin("LED", machine.Pin.OUT)
buffer = []                 # readings that failed to send
clock_synced = False        # becomes True after the first NTP sync


def sync_clock():
    global clock_synced
    try:
        ntptime.settime()   # sets the Pico clock to UTC
        clock_synced = True
    except Exception as e:
        print("NTP failed:", e)


def iso_now():
    t = time.gmtime()
    return "%04d-%02d-%02dT%02d:%02d:%02dZ" % t[:6]


# ---------- Wi-Fi with reconnection ----------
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
    # Turning the radio off between sends is the biggest battery saver
    try:
        wlan.disconnect()
    except Exception:
        pass
    wlan.active(False)


# ---------- Sensors ----------
pulse_count = 0

def _on_pulse(pin):
    global pulse_count
    pulse_count += 1

hall = machine.Pin(HALL_PIN, machine.Pin.IN, machine.Pin.PULL_UP)


def read_wind():
    global pulse_count
    pulse_count = 0
    hall.irq(trigger=machine.Pin.IRQ_FALLING, handler=_on_pulse)
    time.sleep(WIND_SAMPLE_S)
    hall.irq(handler=None)
    rpm = (pulse_count / MAGNETS_PER_REV) * (60 / WIND_SAMPLE_S)
    speed = rpm * WIND_FACTOR
    return round(rpm, 1), round(speed, 2)


def read_aht30():
    # TODO: replace with the AHT30 driver your hardware member uses
    # return temperature_c, humidity_pct
    return None, None


def read_bmp280():
    # TODO: replace with the BMP280 driver (pressure in Pa -> divide by 100 for hPa)
    # return pressure_hpa
    return None


def read_battery():
    # TODO (optional): ADC reading through a voltage divider
    return None


# ---------- Send to Supabase ----------
def send(rows):
    try:
        r = urequests.post(ENDPOINT, headers=HEADERS, json=rows)
        ok = r.status_code in (200, 201, 204)
        if not ok:
            print("Supabase error", r.status_code, r.text)
        r.close()
        return ok
    except Exception as e:
        print("Send failed:", e)
        return False


# ---------- Main loop ----------
def cycle():
    global buffer
    cycle_start = time.time()

    rpm, wind = read_wind()
    temp, hum = read_aht30()
    pres = read_bmp280()

    reading = {
        "device_id": DEVICE_ID,
        "temperature_c": temp,
        "humidity_pct": hum,
        "pressure_hpa": pres,
        "wind_speed_ms": wind,
        "wind_rpm": rpm,
        "battery_v": read_battery(),
    }
    # Device timestamp, so buffered readings keep their real measuring time.
    # If the clock was never synced, leave it out and Supabase uses now().
    if clock_synced:
        reading["measured_at"] = iso_now()
    buffer.append(reading)
    buffer = buffer[-MAX_BUFFER:]

    if wifi_connect():
        sync_clock()        # re-sync every cycle; the Pico clock drifts
        buffer[-1]["rssi"] = wlan.status("rssi")
        if send(buffer):
            print("Sent", len(buffer), "reading(s)")
            buffer = []
        led.on(); time.sleep(0.1); led.off()
    else:
        print("No Wi-Fi, buffered", len(buffer))
    wifi_off()

    # Sleep for the rest of the 10-minute interval
    elapsed = time.time() - cycle_start
    remaining = max(1, INTERVAL_S - elapsed)
    machine.lightsleep(int(remaining * 1000))


time.sleep(3)   # gives you a moment to press Stop in Thonny before it starts
while True:
    try:
        cycle()
    except Exception as e:
        print("Cycle error:", e)
        time.sleep(10)
        machine.reset()  # last resort: restart and keep the station alive