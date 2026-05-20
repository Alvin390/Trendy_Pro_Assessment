import { describe, it, expect, vi, beforeEach } from 'vitest'
import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { renderWithRoute } from '@/test/utils'
import { mockApplication } from '@/test/fixtures'
import { ApplicationFormPage } from '../ApplicationFormPage'

vi.mock('@/api/applications', () => ({
  applicationsApi: {
    get: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
  },
}))

import { applicationsApi } from '@/api/applications'

function renderCreatePage() {
  return renderWithRoute(<ApplicationFormPage />, {
    path: '/applications/new',
    initialPath: '/applications/new',
  })
}

function renderEditPage(id = 1) {
  return renderWithRoute(<ApplicationFormPage />, {
    path: '/applications/:id/edit',
    initialPath: `/applications/${id}/edit`,
  })
}

describe('ApplicationFormPage - create mode', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('renders the New Application heading', () => {
    renderCreatePage()
    expect(screen.getByText('New Application')).toBeInTheDocument()
  })

  it('renders all required form fields', () => {
    renderCreatePage()
    expect(screen.getByPlaceholderText('Full name')).toBeInTheDocument()
    expect(screen.getByPlaceholderText('email@company.com')).toBeInTheDocument()
    expect(screen.getByPlaceholderText('Organisation or company')).toBeInTheDocument()
    expect(screen.getByPlaceholderText(/describe the nature/i)).toBeInTheDocument()
  })

  it('shows validation errors when submitted with empty fields', async () => {
    const user = userEvent.setup()
    renderCreatePage()
    await user.click(screen.getByRole('button', { name: /save as draft/i }))
    await waitFor(() => {
      expect(screen.getByText('Applicant name is required')).toBeInTheDocument()
    })
  })

  it('does not call the create API when form has validation errors', async () => {
    const createFn = vi.mocked(applicationsApi.create)
    const user = userEvent.setup()
    renderCreatePage()
    await user.click(screen.getByRole('button', { name: /save as draft/i }))
    await waitFor(() => {
      expect(screen.getByText('Applicant name is required')).toBeInTheDocument()
    })
    expect(createFn).not.toHaveBeenCalled()
  })

  it('renders the Save as Draft submit button', () => {
    renderCreatePage()
    expect(screen.getByRole('button', { name: /save as draft/i })).toBeInTheDocument()
  })

  it('renders a character counter for the description field', () => {
    renderCreatePage()
    expect(screen.getByText(/0 \/ 2000/)).toBeInTheDocument()
  })

  it('updates the character counter as the user types', async () => {
    const user = userEvent.setup()
    renderCreatePage()
    await user.type(screen.getByPlaceholderText(/describe the nature/i), 'Hello')
    expect(screen.getByText(/5 \/ 2000/)).toBeInTheDocument()
  })
})

describe('ApplicationFormPage - edit mode', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('renders the Edit Application heading', async () => {
    vi.mocked(applicationsApi.get).mockResolvedValue(mockApplication)
    renderEditPage()
    expect(await screen.findByText('Edit Application')).toBeInTheDocument()
  })

  it('pre-fills form fields with existing application data', async () => {
    vi.mocked(applicationsApi.get).mockResolvedValue(mockApplication)
    renderEditPage()
    expect(await screen.findByDisplayValue('Jane Doe')).toBeInTheDocument()
    expect(screen.getByDisplayValue('jane@example.com')).toBeInTheDocument()
    expect(screen.getByDisplayValue('Acme Corp')).toBeInTheDocument()
  })

  it('shows NMI reviewer comment banner when status is Need More Information', async () => {
    vi.mocked(applicationsApi.get).mockResolvedValue({
      ...mockApplication,
      status: 'Need More Information',
      reviewer_comment: 'Please include supporting documents.',
    })
    renderEditPage()
    expect(await screen.findByText('Reviewer requested more information')).toBeInTheDocument()
    expect(screen.getByText('Please include supporting documents.')).toBeInTheDocument()
  })

  it('does not show the NMI banner for a regular Draft application', async () => {
    vi.mocked(applicationsApi.get).mockResolvedValue(mockApplication)
    renderEditPage()
    await screen.findByDisplayValue('Jane Doe')
    expect(screen.queryByText('Reviewer requested more information')).not.toBeInTheDocument()
  })
})
