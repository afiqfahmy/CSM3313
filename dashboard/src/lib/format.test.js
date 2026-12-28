import { describe, it, expect } from 'vitest'
import { formatValue, formatRelativeTime, formatDateTimeMY } from './format'

const NOW = new Date('2026-12-21T08:00:00Z')
const ago = (sec) => new Date(NOW.getTime() - sec * 1000).toISOString()

describe('formatValue', () => {
  it('returns a dash for null, undefined and NaN', () => {
    expect(formatValue(null, 1)).toBe('—')
    expect(formatValue(undefined, 1)).toBe('—')
    expect(formatValue(NaN, 1)).toBe('—')
  })
  it('fixes decimals', () => {
    expect(formatValue(30.456, 1)).toBe('30.5')
    expect(formatValue(75, 0)).toBe('75')
    expect(formatValue(1.2, 2)).toBe('1.20')
  })
  it('formats zero instead of treating it as missing', () => {
    expect(formatValue(0, 2)).toBe('0.00')
  })
})

describe('formatRelativeTime', () => {
  it('says "just now" under one minute', () => {
    expect(formatRelativeTime(ago(30), NOW)).toBe('just now')
  })
  it('shows minutes', () => {
    expect(formatRelativeTime(ago(3 * 60), NOW)).toBe('3 min ago')
  })
  it('shows hours and minutes', () => {
    expect(formatRelativeTime(ago(2 * 3600 + 5 * 60), NOW)).toBe('2 h 5 min ago')
  })
  it('shows whole hours without "0 min"', () => {
    expect(formatRelativeTime(ago(3600), NOW)).toBe('1 h ago')
  })
  it('shows days', () => {
    expect(formatRelativeTime(ago(1 * 86400), NOW)).toBe('1 day ago')
    expect(formatRelativeTime(ago(3 * 86400 + 100), NOW)).toBe('3 days ago')
  })
  it('returns a dash for invalid input', () => {
    expect(formatRelativeTime(null, NOW)).toBe('—')
    expect(formatRelativeTime('nope', NOW)).toBe('—')
  })
})

describe('formatDateTimeMY', () => {
  it('formats in Asia/Kuala_Lumpur time (UTC+8)', () => {
    expect(formatDateTimeMY('2026-12-21T08:05:00Z')).toBe('21 Dec 2026, 4:05 PM')
  })
  it('handles morning times', () => {
    expect(formatDateTimeMY('2026-12-21T01:07:00Z')).toBe('21 Dec 2026, 9:07 AM')
  })
  it('returns a dash for invalid input', () => {
    expect(formatDateTimeMY(null)).toBe('—')
  })
})
