import apiClient from './client'
import type {
  Application,
  ApplicationListItem,
  ApplicationStats,
  ApplicationFilters,
  PaginatedResponse,
  ApplicationCreatePayload,
  ApplicationUpdatePayload,
  ReviewDecisionPayload,
} from '@/types/application'

export const applicationsApi = {
  list(filters?: ApplicationFilters): Promise<PaginatedResponse<ApplicationListItem>> {
    return apiClient.get('/applications/', { params: filters }).then((r) => r.data)
  },

  stats(): Promise<ApplicationStats> {
    return apiClient.get('/applications/stats').then((r) => r.data)
  },

  get(id: number): Promise<Application> {
    return apiClient.get(`/applications/${id}`).then((r) => r.data)
  },

  create(payload: ApplicationCreatePayload): Promise<Application> {
    return apiClient.post('/applications/', payload).then((r) => r.data)
  },

  update(id: number, payload: ApplicationUpdatePayload): Promise<Application> {
    return apiClient.patch(`/applications/${id}`, payload).then((r) => r.data)
  },

  submit(id: number): Promise<Application> {
    return apiClient.post(`/applications/${id}/submit`).then((r) => r.data)
  },

  startReview(id: number): Promise<Application> {
    return apiClient.post(`/applications/${id}/start-review`).then((r) => r.data)
  },

  recordDecision(id: number, payload: ReviewDecisionPayload): Promise<Application> {
    return apiClient.post(`/applications/${id}/decision`, payload).then((r) => r.data)
  },
}
