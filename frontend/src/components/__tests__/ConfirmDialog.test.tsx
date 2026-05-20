import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import ConfirmDialog from '../ConfirmDialog'

function renderDialog(overrides: Partial<React.ComponentProps<typeof ConfirmDialog>> = {}) {
  const defaults = {
    open: true,
    onOpenChange: vi.fn(),
    title: 'Are you sure?',
    description: 'This action cannot be undone.',
    onConfirm: vi.fn(),
  }
  return { ...defaults, ...render(<ConfirmDialog {...defaults} {...overrides} />) }
}

describe('ConfirmDialog', () => {
  it('renders title and description when open', () => {
    renderDialog()
    expect(screen.getByText('Are you sure?')).toBeInTheDocument()
    expect(screen.getByText('This action cannot be undone.')).toBeInTheDocument()
  })

  it('renders nothing meaningful when closed', () => {
    renderDialog({ open: false })
    expect(screen.queryByText('Are you sure?')).not.toBeInTheDocument()
  })

  it('calls onConfirm when the confirm button is clicked', async () => {
    const user = userEvent.setup()
    const onConfirm = vi.fn()
    renderDialog({ onConfirm })
    await user.click(screen.getByText('Confirm'))
    expect(onConfirm).toHaveBeenCalledOnce()
  })

  it('calls onOpenChange(false) when cancel is clicked', async () => {
    const user = userEvent.setup()
    const onOpenChange = vi.fn()
    renderDialog({ onOpenChange })
    await user.click(screen.getByText('Cancel'))
    expect(onOpenChange).toHaveBeenCalledWith(false)
  })

  it('uses custom confirm and cancel labels', () => {
    renderDialog({ confirmLabel: 'Yes, delete', cancelLabel: 'Keep it' })
    expect(screen.getByText('Yes, delete')).toBeInTheDocument()
    expect(screen.getByText('Keep it')).toBeInTheDocument()
  })

  it('disables buttons and shows loading text while loading', () => {
    renderDialog({ loading: true })
    expect(screen.getByText('Please wait...')).toBeInTheDocument()
    expect(screen.getByText('Cancel')).toBeDisabled()
  })
})
