import { useCallback, useEffect, useState } from 'react'
import { fetchLatest, thingspeakConfigured } from '../lib/thingspeak'

const POLL_MS = 60 * 1000  // ThingSpeak has no realtime push, so check for new data every minute
const TICK_MS = 30 * 1000  // re-render so "X min ago" and status update between polls

export function useLatestReading() {
  const [reading, setReading] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [now, setNow] = useState(() => new Date())

  const load = useCallback(async () => {
    if (!thingspeakConfigured) {
      setError('ThingSpeak is not configured. Check VITE_THINGSPEAK_CHANNEL_ID and VITE_THINGSPEAK_READ_KEY in .env.local.')
      setLoading(false)
      return
    }
    try {
      setReading(await fetchLatest())
      setError(null)
    } catch (e) {
      setError(e.message ?? String(e))
    } finally {
      setLoading(false)
      setNow(new Date())
    }
  }, [])

  useEffect(() => {
    load()
    const poll = setInterval(load, POLL_MS)
    const tick = setInterval(() => setNow(new Date()), TICK_MS)
    return () => {
      clearInterval(poll)
      clearInterval(tick)
    }
  }, [load])

  const retry = () => {
    setLoading(true)
    load()
  }

  return { reading, loading, error, now, retry }
}
