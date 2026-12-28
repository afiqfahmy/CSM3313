import { formatDateTimeMY, formatValue } from '../lib/format'

export default function HistoryTable({ rows, metrics }) {
  const newestFirst = [...rows].reverse()
  return (
    <div className="max-h-96 overflow-auto rounded-xl border border-slate-200 bg-white shadow-sm">
      <table className="w-full text-left text-sm">
        <caption className="sr-only">Sensor readings for the selected time range, newest first</caption>
        <thead className="sticky top-0 bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
          <tr>
            <th scope="col" className="px-4 py-3 font-semibold">Time (MYT)</th>
            {metrics.map((m) => (
              <th key={m.key} scope="col" className="px-4 py-3 text-right font-semibold">
                {m.label} ({m.unit})
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {newestFirst.map((r) => (
            <tr key={r.id ?? r.measured_at} className="hover:bg-slate-50">
              <td className="whitespace-nowrap px-4 py-2 text-slate-700">{formatDateTimeMY(r.measured_at)}</td>
              {metrics.map((m) => (
                <td key={m.key} className="px-4 py-2 text-right tabular-nums text-slate-900">
                  {formatValue(r[m.key], m.decimals)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
