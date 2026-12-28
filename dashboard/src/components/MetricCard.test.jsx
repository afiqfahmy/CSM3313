import { render, screen } from '@testing-library/react'
import MetricCard from './MetricCard'

describe('MetricCard', () => {
  it('renders label, formatted value, unit and source', () => {
    render(<MetricCard label="Temperature" value={30.46} decimals={1} unit="°C" source="AHT30" />)
    expect(screen.getByText('Temperature')).toBeInTheDocument()
    expect(screen.getByText('30.5')).toBeInTheDocument()
    expect(screen.getByText('°C')).toBeInTheDocument()
    expect(screen.getByText('AHT30')).toBeInTheDocument()
  })
  it('renders a dash and hides the unit when the value is null', () => {
    render(<MetricCard label="Wind Speed" value={null} decimals={2} unit="m/s" source="DIY Anemometer" />)
    expect(screen.getByText('—')).toBeInTheDocument()
    expect(screen.queryByText('m/s')).not.toBeInTheDocument()
  })
  it('exposes the full reading to screen readers', () => {
    render(<MetricCard label="Humidity" value={75} decimals={0} unit="%RH" source="AHT30" />)
    expect(screen.getByLabelText('Humidity: 75 %RH')).toBeInTheDocument()
  })
})
