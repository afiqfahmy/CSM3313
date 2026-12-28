import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { formatDateTimeMY, formatValue } from '../lib/format'

const LINE = '#0f766e' // teal-700, one series per chart
const tzOpts = { timeZone: 'Asia/Kuala_Lumpur' }
const hourFmt = new Intl.DateTimeFormat('en-GB', { ...tzOpts, hour: 'numeric', hour12: true })
const dayFmt = new Intl.DateTimeFormat('en-GB', { ...tzOpts, day: 'numeric', month: 'short' })

function tickFormatter(rangeId) {
  return (t) => (rangeId === '24h' ? hourFmt.format(t).toUpperCase().replace(' ', '') : dayFmt.format(t))
}

function ChartTooltip({ active, payload, metric }) {
  if (!active || !payload?.length) return null
  const p = payload[0].payload
  if (p.gap) return null
  return (
    <div className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm shadow-md">
      <p className="flex items-center gap-2">
        <span className="h-0.5 w-3 rounded" style={{ background: LINE }} aria-hidden="true" />
        <span className="font-semibold tabular-nums text-slate-900">
          {formatValue(p[metric.key], metric.decimals)} {metric.unit}
        </span>
      </p>
      <p className="mt-0.5 text-xs text-slate-500">{formatDateTimeMY(p.measured_at)}</p>
    </div>
  )
}

function Stat({ label, value, metric }) {
  return (
    <div>
      <dt className="text-xs text-slate-500">{label}</dt>
      <dd className="text-sm font-semibold tabular-nums text-slate-800">
        {formatValue(value, metric.decimals)}
        {value !== null && <span className="ml-0.5 font-normal text-slate-500">{metric.unit}</span>}
      </dd>
    </div>
  )
}

export default function HistoryChart({ metric, data, stats, rangeId, domain }) {
  const Icon = metric.icon
  const hasData = stats.count > 0
  const summary = hasData
    ? `${metric.label} over the selected range: minimum ${formatValue(stats.min, metric.decimals)}, average ${formatValue(stats.avg, metric.decimals)}, maximum ${formatValue(stats.max, metric.decimals)} ${metric.unit}, from ${stats.count} readings.`
    : `${metric.label}: no readings in the selected range.`

  return (
    <figure className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <figcaption className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-center gap-2">
          {Icon && <span className="text-teal-700"><Icon /></span>}
          <h3 className="font-medium text-slate-800">
            {metric.label} <span className="font-normal text-slate-500">({metric.unit})</span>
          </h3>
        </div>
        <dl className="flex gap-5">
          <Stat label="Min" value={stats.min} metric={metric} />
          <Stat label="Avg" value={stats.avg} metric={metric} />
          <Stat label="Max" value={stats.max} metric={metric} />
        </dl>
      </figcaption>

      <p className="sr-only">{summary}</p>

      <div className="h-52" aria-hidden="true">
        {hasData ? (
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data} syncId="history" margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
              <CartesianGrid vertical={false} stroke="#e2e8f0" />
              <XAxis
                dataKey="t"
                type="number"
                scale="time"
                domain={domain}
                tickFormatter={tickFormatter(rangeId)}
                tick={{ fontSize: 12, fill: '#64748b' }}
                tickLine={false}
                axisLine={{ stroke: '#cbd5e1' }}
                minTickGap={24}
              />
              <YAxis
                domain={metric.zeroBased ? [0, 'auto'] : ['auto', 'auto']}
                tickFormatter={(v) => formatValue(v, metric.decimals > 1 ? 1 : metric.decimals)}
                tick={{ fontSize: 12, fill: '#64748b' }}
                tickLine={false}
                axisLine={false}
                width={48}
              />
              <Tooltip
                content={<ChartTooltip metric={metric} />}
                cursor={{ stroke: '#94a3b8', strokeWidth: 1 }}
                isAnimationActive={false}
              />
              <Line
                type="monotone"
                dataKey={metric.key}
                stroke={LINE}
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 4, stroke: '#fff', strokeWidth: 2, fill: LINE }}
                connectNulls={false}
                isAnimationActive={false}
              />
            </LineChart>
          </ResponsiveContainer>
        ) : (
          <div className="flex h-full items-center justify-center rounded-lg bg-slate-50 text-sm text-slate-500">
            No readings in this time range
          </div>
        )}
      </div>
    </figure>
  )
}
