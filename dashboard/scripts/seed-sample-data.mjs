// Inserts 7 days of SAMPLE readings into Supabase so the charts can be tested.
// !! Clear them before the real deployment with supabase/reset-test-data.sql !!
//
// Usage (Command Prompt, inside the dashboard folder), one line at a time:
//   set DEVICE_KEY=your-device-password
//   npm run seed
import { readFileSync } from 'node:fs'
import { createClient } from '@supabase/supabase-js'
import { generateSampleRows } from './sample-data.mjs'

const env = Object.fromEntries(
  readFileSync(new URL('../.env.local', import.meta.url), 'utf8')
    .split(/\r?\n/)
    .filter((l) => l.includes('=') && !l.startsWith('#'))
    .map((l) => [l.slice(0, l.indexOf('=')).trim(), l.slice(l.indexOf('=') + 1).trim()]),
)

const deviceKey = process.env.DEVICE_KEY
if (!deviceKey) {
  console.error('DEVICE_KEY is not set. In Command Prompt run:  set DEVICE_KEY=your-device-password')
  process.exit(1)
}

const supabase = createClient(env.VITE_SUPABASE_URL, env.VITE_SUPABASE_PUBLISHABLE_KEY, {
  global: { headers: { 'x-device-key': deviceKey } },
})

const rows = generateSampleRows()
console.log(`Inserting ${rows.length} sample readings...`)
for (let i = 0; i < rows.length; i += 200) {
  const { error } = await supabase.from('readings').insert(rows.slice(i, i + 200))
  if (error) {
    console.error('Insert failed:', error.message)
    process.exit(1)
  }
  console.log(`  ${Math.min(i + 200, rows.length)} / ${rows.length}`)
}
console.log('Done. Open the dashboard and try the 24 hours / 3 days / 7 days buttons.')
