-- CSM3313 IoT Campus Environmental Monitoring System
-- Supabase schema: run this in Supabase > SQL Editor > New query

-- 1. Readings table: one row per 10-minute reading
create table if not exists public.readings (
  id              bigint generated always as identity primary key,
  device_id       text        not null default 'station-01',
  created_at      timestamptz not null default now(),   -- when the row arrived in Supabase
  measured_at     timestamptz not null default now(),   -- when the Pico took the reading (UTC, via NTP); chart on this
  temperature_c   real,        -- AHT30 (°C)
  humidity_pct    real,        -- AHT30 (%RH)
  pressure_hpa    real,        -- BMP280 (hPa)
  wind_speed_ms   real,        -- DIY anemometer, after calibration (m/s)
  wind_rpm        real,        -- DIY anemometer raw value, kept for calibration evidence
  battery_v       real,        -- optional: battery voltage via ADC divider (power evidence)
  rssi            integer      -- optional: Wi-Fi signal strength (dBm)
);

-- Fast "latest reading" and time-range queries for the dashboard
create index if not exists readings_created_at_idx
  on public.readings (device_id, measured_at desc);

-- 2. Security: Row Level Security
alter table public.readings enable row level security;

-- Anyone (the public dashboard) can READ
create policy "public can read readings"
  on public.readings for select
  to anon
  using (true);

-- Only the station can INSERT: it must send the header  x-device-key: <secret>
-- !! Replace CHANGE_ME_DEVICE_SECRET with a long random string.
-- !! Do NOT commit the real secret to GitHub or put it in Instructables.
create policy "station can insert readings"
  on public.readings for insert
  to anon
  with check (
    coalesce(
      current_setting('request.headers', true)::json ->> 'x-device-key',
      ''
    ) = 'CHANGE_ME_DEVICE_SECRET'
  );

-- No update/delete policies = nobody can edit or delete data through the API.

-- 3. Realtime: let the dashboard receive new rows instantly
alter publication supabase_realtime add table public.readings;
