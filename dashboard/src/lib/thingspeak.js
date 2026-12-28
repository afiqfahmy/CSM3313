// ThingSpeak is the cloud backend. Field order agreed with the Pico code (main.py).
export const FIELD_MAP = {
  field1: 'temperature_c',
  field2: 'humidity_pct',
  field3: 'pressure_hpa',
  field4: 'wind_speed_ms',
  field5: 'wind_rpm',
  field6: 'battery_v',
  field7: 'rssi',
}

const BASE = 'https://api.thingspeak.com'
export const MAX_RESULTS = 8000 // ThingSpeak's per-request maximum (7 days = ~1008 readings)

export const config = {
  channelId: import.meta.env.VITE_THINGSPEAK_CHANNEL_ID,
  readKey: import.meta.env.VITE_THINGSPEAK_READ_KEY ?? '',
}
export const thingspeakConfigured = Boolean(config.channelId)

function toNumber(v) {
  if (v === null || v === undefined || v === '') return null
  const n = Number(v)
  return Number.isFinite(n) ? n : null
}

/** One ThingSpeak feed entry -> one reading in the dashboard's shape. */
export function parseFeed(feed) {
  const reading = { id: feed.entry_id, measured_at: feed.created_at }
  for (const [field, key] of Object.entries(FIELD_MAP)) reading[key] = toNumber(feed[field])
  return reading
}

/** ThingSpeak expects "YYYY-MM-DD HH:NN:SS" (UTC). */
export function toThingSpeakTime(date) {
  return date.toISOString().slice(0, 19).replace('T', ' ')
}

export function feedsUrl({ channelId, readKey, results, start }) {
  const url = new URL(`${BASE}/channels/${channelId}/feeds.json`)
  if (readKey) url.searchParams.set('api_key', readKey)
  if (start) {
    url.searchParams.set('start', toThingSpeakTime(start))
    url.searchParams.set('results', String(MAX_RESULTS))
  } else {
    url.searchParams.set('results', String(results ?? 1))
  }
  return url.toString()
}

async function getFeeds(params) {
  const res = await fetch(feedsUrl({ ...config, ...params }))
  if (!res.ok) throw new Error(`ThingSpeak returned HTTP ${res.status}`)
  const body = await res.json()
  if (body === -1 || !body?.feeds) throw new Error('ThingSpeak refused the request. Check the channel ID and read API key.')
  return body.feeds.map(parseFeed)
}

export async function fetchLatest() {
  const rows = await getFeeds({ results: 1 })
  return rows.at(-1) ?? null
}

export async function fetchSince(start) {
  return getFeeds({ start })
}
