import { describe, it, expect } from 'vitest'
import { RANGES, rangeStart, computeStats, insertGaps, toCsv } from './history'

const T0 = Date.parse('2026-12-21T00:00:00Z')
const row = (min, v) => ({ measured_at: new Date(T0 + min * 60000).toISOString(), temperature_c: v })

describe('RANGES / rangeStart', () => {
  it('offers 24h, 3d and 7d', () => {
    expect(RANGES.map((r) => r.id)).toEqual(['24h', '3d', '7d'])
  })
  it('computes the start time for each range', () => {
    const now = new Date('2026-12-28T00:00:00Z')
    expect(rangeStart('24h', now).toISOString()).toBe('2026-12-27T00:00:00.000Z')
    expect(rangeStart('3d', now).toISOString()).toBe('2026-12-25T00:00:00.000Z')
    expect(rangeStart('7d', now).toISOString()).toBe('2026-12-21T00:00:00.000Z')
  })
  it('falls back to 24h for an unknown range', () => {
    const now = new Date('2026-12-28T00:00:00Z')
    expect(rangeStart('nope', now).toISOString()).toBe('2026-12-27T00:00:00.000Z')
  })
})

describe('computeStats', () => {
  it('returns min, max, average and count, ignoring nulls', () => {
    const rows = [row(0, 28), row(10, null), row(20, 30), row(30, 32)]
    expect(computeStats(rows, 'temperature_c')).toEqual({ min: 28, max: 32, avg: 30, count: 3 })
  })
  it('returns nulls when there is no data', () => {
    expect(computeStats([], 'temperature_c')).toEqual({ min: null, max: null, avg: null, count: 0 })
    expect(computeStats([row(0, null)], 'temperature_c')).toEqual({ min: null, max: null, avg: null, count: 0 })
  })
})

describe('insertGaps', () => {
  it('adds a null point where readings stop for more than 30 minutes', () => {
    const rows = [row(0, 28), row(10, 29), row(60, 30)]
    const out = insertGaps(rows)
    expect(out).toHaveLength(4)
    expect(out[2]).toMatchObject({ gap: true, temperature_c: null })
    expect(out[3].temperature_c).toBe(30)
  })
  it('leaves regular 10-minute data unchanged', () => {
    const rows = [row(0, 28), row(10, 29), row(20, 30)]
    expect(insertGaps(rows)).toHaveLength(3)
  })
  it('adds a time value (ms) to each point for the chart axis', () => {
    expect(insertGaps([row(0, 28)])[0].t).toBe(T0)
  })
})

describe('toCsv', () => {
  it('writes a header and one line per row, blank for nulls', () => {
    const csv = toCsv([{ measured_at: '2026-12-21T00:00:00Z', temperature_c: 28.5, humidity_pct: null }], [
      { key: 'temperature_c', header: 'temperature_c' },
      { key: 'humidity_pct', header: 'humidity_pct' },
    ])
    expect(csv).toBe('measured_at,temperature_c,humidity_pct\n2026-12-21T00:00:00Z,28.5,')
  })
})
