import { useCallback, useEffect, useRef, useState } from 'react'
import { fetchSince, thingspeakConfigured } from '../lib/thingspeak'
import { rangeStart } from '../lib/history'

const POLL_MS = 2 * 60 * 1000

export function useHistory(rangeId) {
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(true)       // first load only
  const [refreshing, setRefreshing] = useState(false) // later loads keep the old chart visible
  const [error, setError] = useState(null)
  const [since, setSince] = useState(() => rangeStart(rangeId))
  const loadedOnce = useRef(false)

  const load = useCallback(async () => {
    if (!thingspeakConfigured) {
      setError('ThingSpeak is not configured.')
      setLoading(false)
      return
    }
    const start = rangeStart(rangeId)
    if (loadedOnce.current) setRefreshing(true)
    try {
      const data = await fetchSince(start)
      data.sort((a, b) => Date.parse(a.measured_at) - Date.parse(b.measured_at))
      setRows(data)
      setSince(start)
      setError(null)
    } catch (e) {
      setError(e.message ?? String(e))
    } finally {
      loadedOnce.current = true
      setLoading(false)
      setRefreshing(false)
    }
  }, [rangeId])

  useEffect(() => {
    load()
    const timer = setInterval(load, POLL_MS)
    return () => clearInterval(timer)
  }, [load])

  return { rows, since, loading, refreshing, error, retry: load }
}
