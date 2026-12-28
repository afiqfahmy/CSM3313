import { describe, it, expect } from 'vitest'
import { getDeviceStatus } from './status'

const NOW = new Date('2026-12-21T08:00:00Z')
const ago = (min, sec = 0) => new Date(NOW.getTime() - (min * 60 + sec) * 1000).toISOString()

describe('getDeviceStatus', () => {
  it('is online when the last reading is fresh (2 min ago)', () => {
    expect(getDeviceStatus(ago(2), NOW)).toBe('online')
  })
  it('is online at exactly 15:00', () => {
    expect(getDeviceStatus(ago(15), NOW)).toBe('online')
  })
  it('is delayed at 15:01', () => {
    expect(getDeviceStatus(ago(15, 1), NOW)).toBe('delayed')
  })
  it('is delayed at exactly 30:00', () => {
    expect(getDeviceStatus(ago(30), NOW)).toBe('delayed')
  })
  it('is offline at 30:01', () => {
    expect(getDeviceStatus(ago(30, 1), NOW)).toBe('offline')
  })
  it('is offline when there is no reading', () => {
    expect(getDeviceStatus(null, NOW)).toBe('offline')
    expect(getDeviceStatus(undefined, NOW)).toBe('offline')
  })
  it('is offline when the timestamp is invalid', () => {
    expect(getDeviceStatus('not-a-date', NOW)).toBe('offline')
  })
  it('treats a slightly future timestamp (clock drift) as online', () => {
    expect(getDeviceStatus(ago(-1), NOW)).toBe('online')
  })
})
