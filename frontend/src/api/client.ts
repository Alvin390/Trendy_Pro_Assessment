import axios from 'axios'

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? '/api',
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15_000,
})

function extractMessage(error: unknown): string {
  if (!axios.isAxiosError(error)) {
    return 'Something went wrong. Please try again.'
  }

  if (error.code === 'ECONNABORTED' || error.code === 'ERR_NETWORK') {
    return 'Unable to reach the server. Check your connection and try again.'
  }

  const data = error.response?.data

  // Ninja returns { detail: string } for our custom errors
  if (typeof data?.detail === 'string') {
    return data.detail
  }

  // Pydantic validation errors come back as an array
  if (Array.isArray(data?.detail)) {
    return data.detail.map((e: { msg: string }) => e.msg).join(', ')
  }

  const status = error.response?.status
  if (status === 404) return 'The requested resource was not found.'
  if (status === 429) return 'Too many requests. Please slow down and try again.'
  if (status && status >= 500) return 'A server error occurred. Please try again shortly.'

  return 'Something went wrong. Please try again.'
}

apiClient.interceptors.response.use(
  (response) => response,
  (error) => Promise.reject(new Error(extractMessage(error)))
)

export default apiClient
