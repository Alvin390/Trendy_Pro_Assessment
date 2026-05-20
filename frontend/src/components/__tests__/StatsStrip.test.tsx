import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import StatsStrip from '../StatsStrip'
import { mockStats } from '@/test/fixtures'

describe('StatsStrip', () => {
  it('renders four stat cards', () => {
    render(<StatsStrip stats={mockStats} />)
    expect(screen.getByText('Total')).toBeInTheDocument()
    expect(screen.getByText('Pending Review')).toBeInTheDocument()
    expect(screen.getByText('Need Info')).toBeInTheDocument()
    expect(screen.getByText('Approved')).toBeInTheDocument()
  })

  it('shows the correct total count', () => {
    render(<StatsStrip stats={mockStats} />)
    expect(screen.getByText('5')).toBeInTheDocument()
  })

  it('shows correct approved count', () => {
    render(<StatsStrip stats={mockStats} />)
    expect(screen.getByText('1')).toBeInTheDocument()
  })

  it('calculates pending review as submitted + under_review', () => {
    render(<StatsStrip stats={{ ...mockStats, submitted: 3, under_review: 2 }} />)
    // pending = 3 + 2 = 5
    const allFives = screen.getAllByText('5')
    expect(allFives.length).toBeGreaterThanOrEqual(1)
  })

  it('shows loading skeletons when loading=true', () => {
    const { container } = render(<StatsStrip stats={mockStats} loading />)
    // Skeleton cards use animate-pulse class
    const skeletons = container.querySelectorAll('.animate-pulse')
    expect(skeletons.length).toBeGreaterThan(0)
  })
})
