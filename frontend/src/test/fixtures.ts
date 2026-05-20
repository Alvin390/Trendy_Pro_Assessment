import type { Application, ApplicationListItem, ApplicationStats, PaginatedResponse } from '@/types/application'

export const mockApplication: Application = {
  id: 1,
  tracking_number: 'APP-20260101-0001',
  applicant_name: 'Jane Doe',
  applicant_email: 'jane@example.com',
  company_name: 'Acme Corp',
  application_type: 'Renewal',
  description: 'This is a test application description.',
  status: 'Draft',
  reviewer_comment: '',
  created_at: '2026-01-01T10:00:00Z',
  updated_at: '2026-01-01T10:00:00Z',
  submitted_at: null,
  reviewed_at: null,
}

export const mockListItem: ApplicationListItem = {
  id: 1,
  tracking_number: 'APP-20260101-0001',
  applicant_name: 'Jane Doe',
  company_name: 'Acme Corp',
  application_type: 'Renewal',
  status: 'Draft',
  created_at: '2026-01-01T10:00:00Z',
}

export const mockPaginatedList: PaginatedResponse<ApplicationListItem> = {
  count: 1,
  total_pages: 1,
  page: 1,
  page_size: 20,
  results: [mockListItem],
}

export const mockEmptyList: PaginatedResponse<ApplicationListItem> = {
  count: 0,
  total_pages: 1,
  page: 1,
  page_size: 20,
  results: [],
}

export const mockStats: ApplicationStats = {
  total: 5,
  draft: 2,
  submitted: 1,
  under_review: 1,
  need_more_information: 0,
  approved: 1,
  rejected: 0,
}
