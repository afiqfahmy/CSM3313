import { ThermometerIcon, DropletIcon, GaugeIcon, WindIcon } from '../components/Icons'

// Single source of truth for every sensor value shown on the dashboard.
export const METRICS = [
  { key: 'temperature_c', label: 'Temperature', unit: '°C', decimals: 1, source: 'AHT30', icon: ThermometerIcon },
  { key: 'humidity_pct', label: 'Humidity', unit: '%RH', decimals: 0, source: 'AHT30', icon: DropletIcon },
  { key: 'pressure_hpa', label: 'Air Pressure', unit: 'hPa', decimals: 1, source: 'BMP280', icon: GaugeIcon },
  { key: 'wind_speed_ms', label: 'Wind Speed', unit: 'm/s', decimals: 2, source: 'DIY Anemometer', icon: WindIcon, zeroBased: true },
]
