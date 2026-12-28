import { formatValue } from '../lib/format'

export default function MetricCard({ label, value, decimals, unit, source, icon: Icon }) {
  const formatted = formatValue(value, decimals)
  const missing = formatted === '—'
  const spoken = missing ? `${label}: no data` : `${label}: ${formatted} ${unit}`

  return (
    <article
      aria-label={spoken}
      className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
    >
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-medium text-slate-600">{label}</h2>
        {Icon && (
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-teal-50 text-teal-700">
            <Icon />
          </span>
        )}
      </div>
      <p className="flex items-baseline gap-1.5" aria-hidden="true">
        <span className={`text-4xl font-semibold tracking-tight tabular-nums ${missing ? 'text-slate-400' : 'text-slate-900'}`}>
          {formatted}
        </span>
        {!missing && <span className="text-base font-medium text-slate-500">{unit}</span>}
      </p>
      <p className="text-xs text-slate-500">
        Sensor: <span className="font-medium text-slate-600">{source}</span>
      </p>
    </article>
  )
}
