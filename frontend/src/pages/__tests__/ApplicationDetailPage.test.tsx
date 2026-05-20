import { describe, it, expect, vi, beforeEach } from 'vitest'
import { screen } from '@testing-library/react'
import { renderWithRoute } from '@/test/utils'
import { mockApplication } from '@/test/fixtures'
import { ApplicationDetailPage } from '../ApplicationDetailPage'

vi.mock('@/api/applications', () => ({
  applicationsApi: {
    get: vi.fn(),
    submit: vi.fn(),
    startReview: vi.fn(),
    recordDecision: vi.fn(),
  },
}))

import { applicationsApi } from '@/api/applications'

function renderDetailPage(id = 1) {
  return renderWithRoute(<ApplicationDetailPage />, {
    path: '/applications/:id',
    initialPath: `/applications/${id}`,
  })
}

describe('ApplicationDetailPage', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.mocked(applicationsApi.get).mockResolvedValue(mockApplication)
  })

  it('shows a loading skeleton before data arrives', () => {
    vi.mocked(applicationsApi.get).mockReturnValue(new Promise(() => {}))
    const { container } = renderDetailPage()
    expect(container.querySelector('.animate-pulse')).toBeInTheDocument()
  })

  it('renders the applicant name after loading', async () => {
    renderDetailPage()
    // Name appears in both h1 and the detail row - check the heading specifically
    expect(await screen.findByRole('heading', { name: 'Jane Doe' })).toBeInTheDocument()
  })

  it('renders the tracking number', async () => {
    renderDetailPage()
    const trackingElements = await screen.findAllByText('APP-20260101-0001')
    expect(trackingElements.length).toBeGreaterThan(0)
  })

  it('renders the workflow stepper', async () => {
    renderDetailPage()
    // "Decision" is unique to the WorkflowStepper's final step label
    expect(await screen.findByText('Decision')).toBeInTheDocument()
  })

  it('shows Edit and Submit buttons for a Draft application', async () => {
    renderDetailPage()
    expect(await screen.findByRole('button', { name: /edit/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /submit/i })).toBeInTheDocument()
  })

  it('shows Start Review button for a Submitted application', async () => {
    vi.mocked(applicationsApi.get).mockResolvedValue({
      ...mockApplication,
      status: 'Submitted',
      submitted_at: '2026-01-02T10:00:00Z',
    })
    renderDetailPage()
    expect(await screen.findByRole('button', { name: /start review/i })).toBeInTheDocument()
  })

  it('shows Record Decision button for an Under Review application', async () => {
    vi.mocked(applicationsApi.get).mockResolvedValue({
      ...mockApplication,
      status: 'Under Review',
    })
    renderDetailPage()
    expect(await screen.findByRole('button', { name: /record decision/i })).toBeInTheDocument()
  })

  it('shows the reviewer comment banner when status is Need More Information', async () => {
    vi.mocked(applicationsApi.get).mockResolvedValue({
      ...mockApplication,
      status: 'Need More Information',
      reviewer_comment: 'Please provide proof of registration.',
    })
    renderDetailPage()
    expect(await screen.findByText('Reviewer Notes')).toBeInTheDocument()
    expect(screen.getByText('Please provide proof of registration.')).toBeInTheDocument()
  })

  it('shows the approved banner for an Approved application', async () => {
    vi.mocked(applicationsApi.get).mockResolvedValue({
      ...mockApplication,
      status: 'Approved',
      reviewed_at: '2026-01-05T12:00:00Z',
    })
    renderDetailPage()
    expect(await screen.findByText('Application Approved')).toBeInTheDocument()
  })

  it('shows the rejection banner for a Rejected application', async () => {
    vi.mocked(applicationsApi.get).mockResolvedValue({
      ...mockApplication,
      status: 'Rejected',
      reviewer_comment: 'Does not meet the required criteria.',
      reviewed_at: '2026-01-05T12:00:00Z',
    })
    renderDetailPage()
    expect(await screen.findByText('Application Rejected')).toBeInTheDocument()
    expect(screen.getByText('Does not meet the required criteria.')).toBeInTheDocument()
  })

  it('shows application description in a Description section', async () => {
    renderDetailPage()
    expect(await screen.findByText('Description')).toBeInTheDocument()
    expect(screen.getByText('This is a test application description.')).toBeInTheDocument()
  })
})
