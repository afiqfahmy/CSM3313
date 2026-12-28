import { useCallback, useEffect, useRef, useState } from 'react'
import { supabase, supabaseConfigured } from '../lib/supabase'
import { rangeStart } from '../lib/history'

const PAGE = 1000            // Supabase returns at most 1000 rows per request
const REFETCH_MS = 5 * 60 * 1000
const COLUMNS = 'id,measured_at,temperature_c,humidity_pct,pressure_hpa,wind_speed_ms,wind_rpm,battery_v,rssi'

async function fetchRange(since) {
  const rows = []
  for (let from = 0; ; from += PAGE) {
    const { data, error } = await supabase
      .from('readings')
      .select(COLUMNS)
      .gte('measured_at', since.toISOString())
      .order('measured_at', { ascending: true })
      .range(from, from + PAGE - 1)
    if (error) throw error
    rows.push(...data)
    if (data.length < PAGE) return rows
  }
}

export function useHistory(rangeId) {
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(true)       // first load only
  const [refreshing, setRefreshing] = useState(false) // later loads keep the old chart visible
  const [error, setError] = useState(null)
  const [since, setSince] = useState(() => rangeStart(rangeId))
  const loadedOnce = useRef(false)

  const load = useCallback(async () => {
    if (!supabaseConfigured) {
      setError('Supabase is not configured.')
      setLoading(false)
      return
    }
    const start = rangeStart(rangeId)
    if (loadedOnce.current) setRefreshing(true)
    try {
      const data = await fetchRange(start)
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
    if (!supabaseConfigured) return

    const channel = supabase
      .channel(`history-${rangeId}`)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'readings' }, (payload) => {
        const row = payload.new
        setRows((prev) =>
          [...prev.filter((r) => r.id !== row.id), row].sort(
            (a, b) => Date.parse(a.measured_at) - Date.parse(b.measured_at),
          ),
        )
      })
      .subscribe()

    const timer = setInterval(load, REFETCH_MS)
    return () => {
      clearInterval(timer)
      supabase.removeChannel(channel)
    }
  }, [load, rangeId])

  return { rows, since, loading, refreshing, error, retry: load }
}
