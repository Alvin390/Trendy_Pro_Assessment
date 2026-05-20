import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { StatusBadge } from '../StatusBadge'

describe('StatusBadge', () => {
  it('renders Draft label', () => {
    render(<StatusBadge status="Draft" />)
    expect(screen.getByText('Draft')).toBeInTheDocument()
  })

  it('renders Submitted label', () => {
    render(<StatusBadge status="Submitted" />)
    expect(screen.getByText('Submitted')).toBeInTheDocument()
  })

  it('renders Approved label', () => {
    render(<StatusBadge status="Approved" />)
    expect(screen.getByText('Approved')).toBeInTheDocument()
  })

  it('renders Rejected label', () => {
    render(<StatusBadge status="Rejected" />)
    expect(screen.getByText('Rejected')).toBeInTheDocument()
  })

  it('renders Need More Information as shortened label', () => {
    render(<StatusBadge status="Need More Information" />)
    expect(screen.getByText('More Info Needed')).toBeInTheDocument()
  })

  it('renders Under Review label', () => {
    render(<StatusBadge status="Under Review" />)
    expect(screen.getByText('Under Review')).toBeInTheDocument()
  })
})
