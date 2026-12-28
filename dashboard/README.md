# CSM3313 IoT Campus Environmental Monitoring Dashboard

Live web dashboard for the CSM3313 IoT weather station (AHT30, BMP280, DIY anemometer).
Data comes from Supabase table `public.readings`.

## Phase 1 features
- Current readings: temperature (°C), humidity (%RH), air pressure (hPa), wind speed (m/s)
- Device status: Online (≤15 min), Delayed (15–30 min), Offline (>30 min)
- Last updated time (Malaysia time) + "X min ago"
- Realtime updates via Supabase Realtime, plus a 60 s backup refresh
- Loading, error and empty states; responsive down to 360 px

## Setup
1. Copy `.env.example` to `.env.local` and fill in the Supabase URL and publishable key
   (already filled in for this project).
2. Install and run:

```
npm install
npm run dev
```

## Other commands
```
npm run test -- --run
npm run build
npm run check:supabase
```

Never put a Supabase secret / service_role key in this project.
