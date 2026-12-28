import { formatValue } from '../lib/format'
import { BatteryIcon, WifiIcon } from './Icons'

function Item({ icon: Icon, label, value, unit }) {
  const formatted = value
  return (
    <div className="flex items-center gap-2">
      <Icon className="text-slate-400" />
      <span className="text-slate-500">{label}</span>
      <span className="font-medium tabular-nums text-slate-800">
        {formatted}{formatted !== '—' && ` ${unit}`}
      </span>
    </div>
  )
}

export default function StationInfo({ batteryV, rssi }) {
  return (
    <section
      aria-label="Station health"
      className="flex flex-wrap items-center gap-x-8 gap-y-3 rounded-xl border border-slate-200 bg-white px-5 py-4 text-sm shadow-sm"
    >
      <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500">Station health</h2>
      <Item icon={BatteryIcon} label="Battery" value={formatValue(batteryV, 2)} unit="V" />
      <Item icon={WifiIcon} label="Wi-Fi signal" value={formatValue(rssi, 0)} unit="dBm" />
    </section>
  )
}
