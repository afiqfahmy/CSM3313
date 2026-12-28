import { render, screen, within } from '@testing-library/react'
import HistoryTable from './HistoryTable'
import { METRICS } from '../lib/metrics'

const rows = [
  { id: 1, measured_at: '2026-12-21T08:00:00Z', temperature_c: 28, humidity_pct: 80, pressure_hpa: 1008, wind_speed_ms: 1 },
  { id: 2, measured_at: '2026-12-21T08:10:00Z', temperature_c: 29.04, humidity_pct: null, pressure_hpa: 1008.2, wind_speed_ms: 1.5 },
]

describe('HistoryTable', () => {
  it('lists newest readings first with units in headers and dashes for missing values', () => {
    render(<HistoryTable rows={rows} metrics={METRICS} />)
    expect(screen.getByRole('columnheader', { name: 'Temperature (°C)' })).toBeInTheDocument()
    const bodyRows = screen.getAllByRole('row').slice(1)
    expect(within(bodyRows[0]).getByText('21 Dec 2026, 4:10 PM')).toBeInTheDocument()
    expect(within(bodyRows[0]).getByText('29.0')).toBeInTheDocument()
    expect(within(bodyRows[0]).getByText('—')).toBeInTheDocument()
  })
})
