const STYLES = {
  online: { label: 'Online', dot: 'bg-emerald-500', pill: 'bg-emerald-50 text-emerald-800 ring-emerald-200' },
  delayed: { label: 'Delayed', dot: 'bg-amber-500', pill: 'bg-amber-50 text-amber-900 ring-amber-200' },
  offline: { label: 'Offline', dot: 'bg-red-500', pill: 'bg-red-50 text-red-800 ring-red-200' },
}

export default function StatusPill({ status }) {
  const s = STYLES[status] ?? STYLES.offline
  return (
    <span
      role="status"
      aria-label={`Device status: ${s.label}`}
      className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-sm font-medium ring-1 ring-inset ${s.pill}`}
    >
      <span className="relative flex h-2.5 w-2.5" aria-hidden="true">
        {status === 'online' && (
          <span className={`absolute inline-flex h-full w-full animate-ping rounded-full opacity-60 motion-reduce:hidden ${s.dot}`} />
        )}
        <span className={`relative inline-flex h-2.5 w-2.5 rounded-full ${s.dot}`} />
      </span>
      {s.label}
    </span>
  )
}
