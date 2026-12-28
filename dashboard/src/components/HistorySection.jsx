import { useMemo, useState } from 'react'
import { useHistory } from '../hooks/useHistory'
import { computeStats, insertGaps, toCsv, RANGES } from '../lib/history'
import { METRICS } from '../lib/metrics'
import RangeTabs from './RangeTabs'
import HistoryChart from './HistoryChart'
import HistoryTable from './HistoryTable'

function downloadCsv(rows, rangeId) {
  const csv = toCsv(rows, [
    ...METRICS.map((m) => ({ key: m.key, header: m.key })),
    { key: 'wind_rpm', header: 'wind_rpm' },
    { key: 'battery_v', header: 'battery_v' },
    { key: 'rssi', header: 'rssi' },
  ])
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `station-01-readings-${rangeId}.csv`
  a.click()
  URL.revokeObjectURL(url)
}

export default function HistorySection() {
  const [rangeId, setRangeId] = useState('24h')
  const [showTable, setShowTable] = useState(false)
  const { rows, since, loading, refreshing, error, retry } = useHistory(rangeId)

  const chartData = useMemo(() => insertGaps(rows), [rows])
  const stats = useMemo(() => Object.fromEntries(METRICS.map((m) => [m.key, computeStats(rows, m.key)])), [rows])
  const domain = [since.getTime(), Date.now()]
  const rangeLabel = RANGES.find((r) => r.id === rangeId)?.label

  return (
    <section aria-labelledby="history-heading" className="flex flex-col gap-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 id="history-heading" className="text-lg font-semibold tracking-tight text-slate-900">Historical trends</h2>
          <p className="text-sm text-slate-500">
            {loading ? 'Loading…' : `${rows.length} readings in the last ${rangeLabel}. Gaps in a line mean no data was received.`}
          </p>
        </div>
        <RangeTabs value={rangeId} onChange={setRangeId} />
      </div>

      {error ? (
        <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-white p-5 text-sm shadow-sm">
          <p className="text-red-800">Could not load history: {error}</p>
          <button type="button" onClick={retry} className="rounded-lg bg-teal-700 px-4 py-2 font-medium text-white hover:bg-teal-800">
            Try again
          </button>
        </div>
      ) : loading ? (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2" aria-busy="true">
          {METRICS.map((m) => (
            <div key={m.key} className="h-72 animate-pulse rounded-xl border border-slate-200 bg-white motion-reduce:animate-none" />
          ))}
        </div>
      ) : (
        <>
          <div className={`grid grid-cols-1 gap-4 transition-opacity lg:grid-cols-2 ${refreshing ? 'opacity-60' : ''}`} aria-busy={refreshing}>
            {METRICS.map((m) => (
              <HistoryChart key={m.key} metric={m} data={chartData} stats={stats[m.key]} rangeId={rangeId} domain={domain} />
            ))}
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              aria-expanded={showTable}
              onClick={() => setShowTable((v) => !v)}
              className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-sm hover:bg-slate-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
            >
              {showTable ? 'Hide data table' : 'Show data table'}
            </button>
            <button
              type="button"
              disabled={rows.length === 0}
              onClick={() => downloadCsv(rows, rangeId)}
              className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-sm hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
            >
              Download CSV
            </button>
          </div>
          {showTable && <HistoryTable rows={rows} metrics={METRICS} />}
        </>
      )}
    </section>
  )
}
