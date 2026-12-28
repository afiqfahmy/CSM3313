export function formatValue(value, decimals = 1) {
  if (value === null || value === undefined || Number.isNaN(Number(value))) return '—'
  return Number(value).toFixed(decimals)
}

export function formatRelativeTime(timestamp, now = new Date()) {
  if (!timestamp) return '—'
  const t = new Date(timestamp).getTime()
  if (Number.isNaN(t)) return '—'
  const sec = Math.max(0, Math.floor((now.getTime() - t) / 1000))
  if (sec < 60) return 'just now'
  const min = Math.floor(sec / 60)
  if (min < 60) return `${min} min ago`
  const hours = Math.floor(min / 60)
  if (hours < 24) {
    const rem = min % 60
    return rem ? `${hours} h ${rem} min ago` : `${hours} h ago`
  }
  const days = Math.floor(hours / 24)
  return days === 1 ? '1 day ago' : `${days} days ago`
}

const myFormatter = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Asia/Kuala_Lumpur',
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  hour: 'numeric',
  minute: '2-digit',
  hour12: true,
})

/** "21 Dec 2026, 4:05 PM" in Malaysia time */
export function formatDateTimeMY(timestamp) {
  if (!timestamp) return '—'
  const d = new Date(timestamp)
  if (Number.isNaN(d.getTime())) return '—'
  const p = Object.fromEntries(myFormatter.formatToParts(d).map((x) => [x.type, x.value]))
  return `${p.day} ${p.month} ${p.year}, ${p.hour}:${p.minute} ${p.dayPeriod.toUpperCase()}`
}
