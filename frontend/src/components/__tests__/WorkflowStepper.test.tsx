import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import WorkflowStepper from '../WorkflowStepper'

describe('WorkflowStepper', () => {
  it('renders all four step labels', () => {
    render(<WorkflowStepper currentStatus="Draft" />)
    expect(screen.getByText('Draft')).toBeInTheDocument()
    expect(screen.getByText('Submitted')).toBeInTheDocument()
    expect(screen.getByText('Under Review')).toBeInTheDocument()
    expect(screen.getByText('Decision')).toBeInTheDocument()
  })

  it('shows "Approved" as the decision label for Approved status', () => {
    render(<WorkflowStepper currentStatus="Approved" />)
    expect(screen.getByText('Approved')).toBeInTheDocument()
  })

  it('shows "Rejected" as the decision label for Rejected status', () => {
    render(<WorkflowStepper currentStatus="Rejected" />)
    expect(screen.getByText('Rejected')).toBeInTheDocument()
  })

  it('shows "Needs Info" label when status is Need More Information', () => {
    render(<WorkflowStepper currentStatus="Need More Information" />)
    expect(screen.getByText('Needs Info')).toBeInTheDocument()
  })

  it('renders step number 1 for the first step', () => {
    render(<WorkflowStepper currentStatus="Draft" />)
    expect(screen.getByText('1')).toBeInTheDocument()
  })
})
