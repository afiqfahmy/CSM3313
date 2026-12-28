import { render, screen, fireEvent } from '@testing-library/react'
import RangeTabs from './RangeTabs'

describe('RangeTabs', () => {
  it('marks the selected range as pressed', () => {
    render(<RangeTabs value="3d" onChange={() => {}} />)
    expect(screen.getByRole('button', { name: '3 days' })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByRole('button', { name: '24 hours' })).toHaveAttribute('aria-pressed', 'false')
  })
  it('calls onChange with the range id', () => {
    const onChange = vi.fn()
    render(<RangeTabs value="24h" onChange={onChange} />)
    fireEvent.click(screen.getByRole('button', { name: '7 days' }))
    expect(onChange).toHaveBeenCalledWith('7d')
  })
})
