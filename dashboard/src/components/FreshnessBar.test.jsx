import { render, screen } from '@testing-library/react'
import FreshnessBar from './FreshnessBar'

const NOW = new Date('2026-12-21T08:08:00Z')

describe('FreshnessBar', () => {
  it('shows the last updated time in Malaysia time with relative age', () => {
    render(<FreshnessBar measuredAt="2026-12-21T08:05:00Z" status="online" now={NOW} />)
    expect(screen.getByText(/21 Dec 2026, 4:05 PM/)).toBeInTheDocument()
    expect(screen.getByText(/3 min ago/)).toBeInTheDocument()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })
  it('warns when data is delayed', () => {
    render(<FreshnessBar measuredAt="2026-12-21T07:50:00Z" status="delayed" now={NOW} />)
    expect(screen.getByRole('alert')).toHaveTextContent(/later than expected/i)
  })
  it('warns when the station is offline', () => {
    render(<FreshnessBar measuredAt="2026-12-21T06:00:00Z" status="offline" now={NOW} />)
    expect(screen.getByRole('alert')).toHaveTextContent(/may be outdated/i)
  })
})
