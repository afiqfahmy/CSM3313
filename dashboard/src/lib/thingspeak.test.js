import { describe, it, expect } from 'vitest'
import { FIELD_MAP, parseFeed, feedsUrl, toThingSpeakTime } from './thingspeak'

describe('FIELD_MAP', () => {
  it('maps ThingSpeak fields 1-7 to dashboard keys in the agreed order', () => {
    expect(FIELD_MAP).toEqual({
      field1: 'temperature_c',
      field2: 'humidity_pct',
      field3: 'pressure_hpa',
      field4: 'wind_speed_ms',
      field5: 'wind_rpm',
      field6: 'battery_v',
      field7: 'rssi',
    })
  })
})

describe('parseFeed', () => {
  it('converts a ThingSpeak entry into a reading with numbers', () => {
    const r = parseFeed({
      created_at: '2026-12-28T12:50:00Z', entry_id: 5,
      field1: '27.5', field2: '70', field3: '1009.1', field4: '1.5', field5: '50', field6: '7.9', field7: '-60',
    })
    expect(r).toEqual({
      id: 5, measured_at: '2026-12-28T12:50:00Z',
      temperature_c: 27.5, humidity_pct: 70, pressure_hpa: 1009.1, wind_speed_ms: 1.5,
      wind_rpm: 50, battery_v: 7.9, rssi: -60,
    })
  })
  it('turns empty, null, missing or non-numeric fields into null', () => {
    const r = parseFeed({ created_at: '2026-12-28T12:50:00Z', entry_id: 6, field1: '', field2: null, field4: 'nan' })
    expect(r.temperature_c).toBeNull()
    expect(r.humidity_pct).toBeNull()
    expect(r.pressure_hpa).toBeNull()
    expect(r.wind_speed_ms).toBeNull()
  })
  it('keeps zero as a real value', () => {
    expect(parseFeed({ created_at: 'x', entry_id: 1, field4: '0' }).wind_speed_ms).toBe(0)
  })
})

describe('toThingSpeakTime', () => {
  it('formats a date as UTC "YYYY-MM-DD HH:NN:SS"', () => {
    expect(toThingSpeakTime(new Date('2026-12-21T08:05:09.123Z'))).toBe('2026-12-21 08:05:09')
  })
})

describe('feedsUrl', () => {
  it('builds the latest-reading URL', () => {
    const u = new URL(feedsUrl({ channelId: '3630743', readKey: 'KEY', results: 1 }))
    expect(u.origin + u.pathname).toBe('https://api.thingspeak.com/channels/3630743/feeds.json')
    expect(u.searchParams.get('api_key')).toBe('KEY')
    expect(u.searchParams.get('results')).toBe('1')
  })
  it('builds a time-range URL with start in UTC', () => {
    const u = new URL(feedsUrl({ channelId: '1', readKey: 'K', start: new Date('2026-12-21T00:00:00Z') }))
    expect(u.searchParams.get('start')).toBe('2026-12-21 00:00:00')
    expect(u.searchParams.get('results')).toBe('8000')
  })
  it('omits api_key for a public channel', () => {
    const u = new URL(feedsUrl({ channelId: '1', readKey: '', results: 1 }))
    expect(u.searchParams.has('api_key')).toBe(false)
  })
})
