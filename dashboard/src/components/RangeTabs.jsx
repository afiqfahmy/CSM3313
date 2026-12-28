import { RANGES } from '../lib/history'

export default function RangeTabs({ value, onChange }) {
  return (
    <div role="group" aria-label="Time range" className="inline-flex rounded-lg border border-slate-200 bg-white p-1 shadow-sm">
      {RANGES.map((r) => {
        const active = r.id === value
        return (
          <button
            key={r.id}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(r.id)}
            className={`rounded-md px-3.5 py-1.5 text-sm font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-teal-700 ${
              active ? 'bg-teal-700 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
            }`}
          >
            {r.label}
          </button>
        )
      })}
    </div>
  )
}
