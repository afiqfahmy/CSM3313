// Readings arrive every 10 minutes.
export const ONLINE_LIMIT_MS = 15 * 60 * 1000
export const DELAYED_LIMIT_MS = 30 * 60 * 1000

/**
 * @param {string|Date|null|undefined} lastMeasuredAt
 * @param {Date} now
 * @returns {'online'|'delayed'|'offline'}
 */
export function getDeviceStatus(lastMeasuredAt, now = new Date()) {
  if (!lastMeasuredAt) return 'offline'
  const t = new Date(lastMeasuredAt).getTime()
  if (Number.isNaN(t)) return 'offline'
  const age = now.getTime() - t
  if (age <= ONLINE_LIMIT_MS) return 'online'
  if (age <= DELAYED_LIMIT_MS) return 'delayed'
  return 'offline'
}
