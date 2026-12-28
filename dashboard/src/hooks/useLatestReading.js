import { useCallback, useEffect, useState } from 'react'
import { supabase, supabaseConfigured } from '../lib/supabase'

const REFETCH_MS = 60 * 1000 // backup refresh in case a realtime event is missed
const TICK_MS = 30 * 1000    // re-render so "X min ago" and status update with no new data

export function useLatestReading() {
  const [reading, setReading] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [now, setNow] = useState(() => new Date())

  const fetchLatest = useCallback(async () => {
    if (!supabaseConfigured) {
      setError('Supabase is not configured. Check VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY in .env.local.')
      setLoading(false)
      return
    }
    const { data, error: err } = await supabase
      .from('readings')
      .select('*')
      .order('measured_at', { ascending: false })
      .limit(1)
    if (err) {
      setError(err.message)
    } else {
      setError(null)
      setReading(data?.[0] ?? null)
    }
    setLoading(false)
    setNow(new Date())
  }, [])

  useEffect(() => {
    fetchLatest()
    if (!supabaseConfigured) return

    const channel = supabase
      .channel('readings-live')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'readings' }, (payload) => {
        const row = payload.new
        // Buffered readings can arrive out of order: only replace if newer.
        setReading((prev) =>
          !prev || new Date(row.measured_at) >= new Date(prev.measured_at) ? row : prev,
        )
        setNow(new Date())
      })
      .subscribe()

    const refetch = setInterval(fetchLatest, REFETCH_MS)
    const tick = setInterval(() => setNow(new Date()), TICK_MS)

    return () => {
      clearInterval(refetch)
      clearInterval(tick)
      supabase.removeChannel(channel)
    }
  }, [fetchLatest])

  const retry = () => {
    setLoading(true)
    fetchLatest()
  }

  return { reading, loading, error, now, retry }
}
