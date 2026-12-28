import { useLatestReading } from './hooks/useLatestReading'
import { getDeviceStatus } from './lib/status'
import StatusPill from './components/StatusPill'
import FreshnessBar from './components/FreshnessBar'
import MetricCard from './components/MetricCard'
import SkeletonCard from './components/SkeletonCard'
import StationInfo from './components/StationInfo'
import { ThermometerIcon, DropletIcon, GaugeIcon, WindIcon, AlertIcon } from './components/Icons'

const METRICS = [
  { key: 'temperature_c', label: 'Temperature', unit: '°C', decimals: 1, source: 'AHT30', icon: ThermometerIcon },
  { key: 'humidity_pct', label: 'Humidity', unit: '%RH', decimals: 0, source: 'AHT30', icon: DropletIcon },
  { key: 'pressure_hpa', label: 'Air Pressure', unit: 'hPa', decimals: 1, source: 'BMP280', icon: GaugeIcon },
  { key: 'wind_speed_ms', label: 'Wind Speed', unit: 'm/s', decimals: 2, source: 'DIY Anemometer', icon: WindIcon },
]

export default function App() {
  const { reading, loading, error, now, retry } = useLatestReading()
  const status = getDeviceStatus(reading?.measured_at, now)

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-5 sm:px-6">
          <div>
            <h1 className="text-xl font-semibold tracking-tight sm:text-2xl">Campus Environmental Monitoring Station</h1>
            <p className="mt-1 text-sm text-slate-500">CSM3313 IoT Computing · Station 01</p>
          </div>
          {!loading && !error && <StatusPill status={status} />}
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 px-4 py-6 sm:px-6 sm:py-8">
        {error ? (
          <div role="alert" className="flex flex-col items-start gap-4 rounded-xl border border-red-200 bg-white p-6 shadow-sm">
            <div className="flex items-center gap-2 text-red-700">
              <AlertIcon />
              <h2 className="font-semibold">Unable to load station data</h2>
            </div>
            <p className="text-sm text-slate-600">{error}</p>
            <button
              type="button"
              onClick={retry}
              className="rounded-lg bg-teal-700 px-4 py-2 text-sm font-medium text-white hover:bg-teal-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
            >
              Try again
            </button>
          </div>
        ) : loading ? (
          <>
            <div className="h-5 w-72 animate-pulse rounded bg-slate-200 motion-reduce:animate-none" aria-hidden="true" />
            <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4" aria-busy="true" aria-label="Loading readings">
              {METRICS.map((m) => <SkeletonCard key={m.key} />)}
            </section>
          </>
        ) : !reading ? (
          <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center shadow-sm">
            <h2 className="font-semibold text-slate-800">No readings yet</h2>
            <p className="mt-2 text-sm text-slate-500">
              The station has not sent any data. This page will update automatically when the first reading arrives.
            </p>
          </div>
        ) : (
          <>
            <FreshnessBar measuredAt={reading.measured_at} status={status} now={now} />
            <section aria-label="Current readings" className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {METRICS.map((m) => (
                <MetricCard
                  key={m.key}
                  label={m.label}
                  value={reading[m.key]}
                  decimals={m.decimals}
                  unit={m.unit}
                  source={m.source}
                  icon={m.icon}
                />
              ))}
            </section>
            <StationInfo batteryV={reading.battery_v} rssi={reading.rssi} />
          </>
        )}
      </main>

      <footer className="border-t border-slate-200 bg-white">
        <p className="mx-auto max-w-6xl px-4 py-4 text-xs text-slate-500 sm:px-6">
          Data refreshes automatically · Readings every 10 minutes
        </p>
      </footer>
    </div>
  )
}
