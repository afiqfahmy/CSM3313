// Proves the Supabase connection works: prints the latest row as JSON.
// Run: npm run check:supabase
import { readFileSync } from 'node:fs'
import { createClient } from '@supabase/supabase-js'

const env = Object.fromEntries(
  readFileSync(new URL('../.env.local', import.meta.url), 'utf8')
    .split(/\r?\n/)
    .filter((l) => l.includes('=') && !l.startsWith('#'))
    .map((l) => [l.slice(0, l.indexOf('=')).trim(), l.slice(l.indexOf('=') + 1).trim()]),
)

const supabase = createClient(env.VITE_SUPABASE_URL, env.VITE_SUPABASE_PUBLISHABLE_KEY)
const { data, error } = await supabase
  .from('readings')
  .select('*')
  .order('measured_at', { ascending: false })
  .limit(1)

if (error) {
  console.error('Supabase error:', error)
  process.exit(1)
}
console.log(JSON.stringify(data?.[0] ?? null, null, 2))
