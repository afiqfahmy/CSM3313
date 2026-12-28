// Generates realistic-looking sample readings (Terengganu coastal climate) for testing charts.
// One reading every 10 minutes, with a deliberate 2-hour gap to show how outages appear.
export function generateSampleRows({ days = 7, end = new Date(), intervalMin = 10 } = {}) {
  const rows = []
  const step = intervalMin * 60 * 1000
  const start = end.getTime() - days * 24 * 60 * 60 * 1000
  const gapStart = start + 3.5 * 24 * 3600 * 1000
  const gapEnd = gapStart + 2 * 3600 * 1000
  let seed = 42
  const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647)

  for (let t = start; t <= end.getTime(); t += step) {
    if (t >= gapStart && t < gapEnd) continue
    const hourMY = (new Date(t).getUTCHours() + 8 + new Date(t).getUTCMinutes() / 60) % 24
    const daily = Math.sin(((hourMY - 9) / 24) * 2 * Math.PI) // peak ~3 PM
    const temp = 28.5 + 3.5 * daily + (rand() - 0.5) * 0.6
    const hum = 80 - 12 * daily + (rand() - 0.5) * 3
    const pres = 1009.5 + 1.2 * Math.sin((hourMY / 12) * 2 * Math.PI) + (rand() - 0.5) * 0.3
    const windBase = Math.max(0, 1.4 + 1.3 * daily)
    const wind = Math.max(0, windBase + (rand() - 0.3) * 1.2)
    rows.push({
      device_id: 'station-01',
      measured_at: new Date(t).toISOString(),
      temperature_c: +temp.toFixed(2),
      humidity_pct: +Math.min(100, hum).toFixed(1),
      pressure_hpa: +pres.toFixed(2),
      wind_speed_ms: +wind.toFixed(2),
      wind_rpm: +(wind / 0.03).toFixed(1),
      battery_v: +(8.2 - ((t - start) / (end.getTime() - start)) * 0.9).toFixed(2),
      rssi: Math.round(-60 + (rand() - 0.5) * 10),
    })
  }
  return rows
}
