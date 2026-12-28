import { render, screen } from '@testing-library/react'
import StatusPill from './StatusPill'

describe('StatusPill', () => {
  it.each([
    ['online', 'Online'],
    ['delayed', 'Delayed'],
    ['offline', 'Offline'],
  ])('shows the text label for %s', (status, label) => {
    render(<StatusPill status={status} />)
    expect(screen.getByText(label)).toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveAccessibleName(`Device status: ${label}`)
  })
  it('falls back to Offline for an unknown status', () => {
    render(<StatusPill status="weird" />)
    expect(screen.getByText('Offline')).toBeInTheDocument()
  })
})
