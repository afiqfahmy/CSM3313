const HOUR = 60 * 60 * 1000

export const RANGES = [
  { id: '24h', label: '24 hours', ms: 24 * HOUR },
  { id: '3d', label: '3 days', ms: 3 * 24 * HOUR },
  { id: '7d', label: '7 days', ms: 7 * 24 * HOUR },
]

export const GAP_MS = 30 * 60 * 1000 // same as the "offline" threshold

export function rangeStart(rangeId, now = new Date()) {
  const r = RANGES.find((x) => x.id === rangeId) ?? RANGES[0]
  return new Date(now.getTime() - r.ms)
}

export function computeStats(rows, key) {
  const values = rows.map((r) => r[key]).filter((v) => v !== null && v !== undefined && !Number.isNaN(Number(v))).map(Number)
  if (values.length === 0) return { min: null, max: null, avg: null, count: 0 }
  const sum = values.reduce((a, b) => a + b, 0)
  return { min: Math.min(...values), max: Math.max(...values), avg: sum / values.length, count: values.length }
}

/**
 * Adds `t` (ms) to each row and inserts a null point wherever readings stop for
 * longer than GAP_MS, so charts show a visible break instead of a misleading line.
 */
export function insertGaps(rows, gapMs = GAP_MS) {
  const out = []
  let prevT = null
  for (const r of rows) {
    const t = Date.parse(r.measured_at)
    if (prevT !== null && t - prevT > gapMs) {
      const gapPoint = { t: prevT + 1, measured_at: new Date(prevT + 1).toISOString(), gap: true }
      for (const k of Object.keys(r)) if (!(k in gapPoint)) gapPoint[k] = null
      out.push(gapPoint)
    }
    out.push({ ...r, t })
    prevT = t
  }
  return out
}

export function toCsv(rows, columns) {
  const header = ['measured_at', ...columns.map((c) => c.header)].join(',')
  const lines = rows.map((r) =>
    [r.measured_at, ...columns.map((c) => (r[c.key] === null || r[c.key] === undefined ? '' : r[c.key]))].join(','),
  )
  return [header, ...lines].join('\n')
}
