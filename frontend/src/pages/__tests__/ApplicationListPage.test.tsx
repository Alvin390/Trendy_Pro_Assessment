import { describe, it, expect, vi, beforeEach } from 'vitest'
import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { renderWithRoute } from '@/test/utils'
import { mockPaginatedList, mockEmptyList, mockStats } from '@/test/fixtures'
import { ApplicationListPage } from '../ApplicationListPage'

vi.mock('@/api/applications', () => ({
  applicationsApi: {
    list: vi.fn(),
    stats: vi.fn(),
  },
}))

import { applicationsApi } from '@/api/applications'

function renderPage() {
  return renderWithRoute(<ApplicationListPage />, {
    path: '/applications',
    initialPath: '/applications',
  })
}

describe('ApplicationListPage', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.mocked(applicationsApi.list).mockResolvedValue(mockPaginatedList)
    vi.mocked(applicationsApi.stats).mockResolvedValue(mockStats)
  })

  it('shows a loading skeleton before data arrives', () => {
    // Make the promise never resolve to hold loading state
    vi.mocked(applicationsApi.list).mockReturnValue(new Promise(() => {}))
    vi.mocked(applicationsApi.stats).mockReturnValue(new Promise(() => {}))
    const { container } = renderPage()
    expect(container.querySelector('.animate-pulse')).toBeInTheDocument()
  })

  it('renders the page heading', async () => {
    renderPage()
    expect(await screen.findByText('Applications')).toBeInTheDocument()
  })

  it('renders an application row from the API response', async () => {
    renderPage()
    expect(await screen.findByText('Jane Doe')).toBeInTheDocument()
    expect(screen.getByText('Acme Corp')).toBeInTheDocument()
  })

  it('renders the stats strip with the Total card', async () => {
    renderPage()
    expect(await screen.findByText('Total')).toBeInTheDocument()
  })

  it('renders the search input', async () => {
    renderPage()
    const searchInput = await screen.findByPlaceholderText(/search by name/i)
    expect(searchInput).toBeInTheDocument()
  })

  it('renders status filter tabs including All and Draft', async () => {
    renderPage()
    expect(await screen.findByRole('button', { name: 'All' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Draft' })).toBeInTheDocument()
  })

  it('shows empty state when the API returns no results', async () => {
    vi.mocked(applicationsApi.list).mockResolvedValue(mockEmptyList)
    renderPage()
    expect(await screen.findByText('No applications yet')).toBeInTheDocument()
  })

  it('shows "No results found" empty state when search yields nothing', async () => {
    vi.mocked(applicationsApi.list).mockResolvedValue(mockEmptyList)
    renderPage()
    // Wait for initial render, then type in search
    const input = await screen.findByPlaceholderText(/search by name/i)
    const user = userEvent.setup()
    await user.type(input, 'xyz')
    await waitFor(() => {
      expect(screen.getByText('No results found')).toBeInTheDocument()
    })
  })

  it('renders the New Application button', async () => {
    renderPage()
    expect(await screen.findByRole('button', { name: /new application/i })).toBeInTheDocument()
  })
})
