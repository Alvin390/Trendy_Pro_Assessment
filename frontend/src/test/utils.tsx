import type { ReactElement } from 'react'
import { render, type RenderOptions } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { MemoryRouter, Routes, Route } from 'react-router-dom'

export function createTestQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: { retry: false, gcTime: 0 },
      mutations: { retry: false },
    },
  })
}

interface TestOptions extends Omit<RenderOptions, 'wrapper'> {
  initialPath?: string
}

export function renderWithProviders(ui: ReactElement, options: TestOptions = {}) {
  const { initialPath = '/', ...renderOptions } = options
  const queryClient = createTestQueryClient()
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={[initialPath]}>
        {ui}
      </MemoryRouter>
    </QueryClientProvider>,
    renderOptions,
  )
}

interface RouteOptions extends TestOptions {
  path: string
}

export function renderWithRoute(ui: ReactElement, options: RouteOptions) {
  const { path, initialPath, ...renderOptions } = options
  const queryClient = createTestQueryClient()
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={[initialPath ?? path]}>
        <Routes>
          <Route path={path} element={ui} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
    renderOptions,
  )
}

export * from '@testing-library/react'
export { renderWithProviders as render }
