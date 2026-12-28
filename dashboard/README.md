# CSM3313 IoT Campus Environmental Monitoring Dashboard

Custom web dashboard for the CSM3313 IoT weather station (AHT30, BMP280, DIY anemometer).
Backend: **ThingSpeak** channel (the Pico W writes to it; this dashboard reads from it).

## ThingSpeak field mapping (must match pico/main.py)
| Field | Data | Unit |
|---|---|---|
| field1 | Temperature | °C |
| field2 | Humidity | %RH |
| field3 | Air pressure | hPa |
| field4 | Wind speed (DIY anemometer) | m/s |
| field5 | Wind RPM (raw, for calibration) | rpm |
| field6 | Battery voltage | V |
| field7 | Wi-Fi RSSI | dBm |

## Features
- Current readings with units, sensor source
- Device status: Online (≤15 min), Delayed (15–30 min), Offline (>30 min)
- Last updated time (Malaysia time) + "X min ago"
- Historical charts (24 h / 3 days / 7 days) with min / avg / max, synced hover, gaps shown for outages
- Data table + CSV download
- Checks ThingSpeak for new data every minute

## Setup
1. Copy `.env.example` to `.env.local` and fill in the channel ID and **read** API key.
2. Install and run:

```
npm install
npm run dev
```

## Other commands
```
npm run test -- --run
npm run build
npm run check:thingspeak
```

Never put the ThingSpeak **write** API key in this project. It belongs only in the Pico's secrets.py.
