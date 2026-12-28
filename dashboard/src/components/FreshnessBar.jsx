import { formatDateTimeMY, formatRelativeTime } from '../lib/format'
import { AlertIcon, ClockIcon } from './Icons'

const WARNINGS = {
  delayed: 'The latest reading is arriving later than expected (readings are sent every 10 minutes). The station may have a weak connection.',
  offline: 'No reading received for over 30 minutes. The station may be offline, so the values shown may be outdated.',
}

export default function FreshnessBar({ measuredAt, status, now }) {
  const warning = WARNINGS[status]
  const tone = status === 'offline'
    ? 'border-red-200 bg-red-50 text-red-900'
    : 'border-amber-200 bg-amber-50 text-amber-900'

  return (
    <section aria-label="Data freshness" className="flex flex-col gap-3">
      <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-slate-600">
        <ClockIcon className="text-slate-400" />
        <span>Last updated:</span>
        <time dateTime={measuredAt ?? undefined} className="font-medium text-slate-900">
          {formatDateTimeMY(measuredAt)}
        </time>
        <span className="text-slate-500">({formatRelativeTime(measuredAt, now)})</span>
      </p>
      {warning && (
        <div role="alert" className={`flex items-start gap-3 rounded-lg border px-4 py-3 text-sm ${tone}`}>
          <AlertIcon className="mt-0.5 shrink-0" />
          <p>{warning}</p>
        </div>
      )}
    </section>
  )
}
