import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY

export const supabaseConfigured = Boolean(url && key)

// Read-only public client (publishable key). Never put a secret/service_role key here.
export const supabase = supabaseConfigured ? createClient(url, key) : null
