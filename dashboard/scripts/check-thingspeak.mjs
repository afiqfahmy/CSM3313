// Proves the ThingSpeak connection works: prints the latest reading as JSON.
// Run: npm run check:thingspeak
import { readFileSync } from 'node:fs'

const env = Object.fromEntries(
  readFileSync(new URL('../.env.local', import.meta.url), 'utf8')
    .split(/\r?\n/)
    .filter((l) => l.includes('=') && !l.startsWith('#'))
    .map((l) => [l.slice(0, l.indexOf('=')).trim(), l.slice(l.indexOf('=') + 1).trim()]),
)

const url = new URL(`https://api.thingspeak.com/channels/${env.VITE_THINGSPEAK_CHANNEL_ID}/feeds.json`)
url.searchParams.set('results', '1')
if (env.VITE_THINGSPEAK_READ_KEY) url.searchParams.set('api_key', env.VITE_THINGSPEAK_READ_KEY)

const res = await fetch(url)
const body = await res.json()
if (!res.ok || body === -1) {
  console.error('ThingSpeak error. HTTP', res.status, body)
  process.exit(1)
}
console.log('Channel:', body.channel?.name, '| total entries:', body.channel?.last_entry_id)
console.log(JSON.stringify(body.feeds?.at(-1) ?? null, null, 2))
