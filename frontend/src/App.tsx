import { lazy, Suspense } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { Toaster } from 'sonner'
import { Layout } from '@/components/Layout'
import { ListPageSkeleton, DetailPageSkeleton, FormPageSkeleton } from '@/components/SkeletonLoader'
import ErrorBoundary from '@/components/ErrorBoundary'

const ApplicationListPage = lazy(() =>
  import('@/pages/ApplicationListPage').then((m) => ({ default: m.ApplicationListPage }))
)
const ApplicationFormPage = lazy(() =>
  import('@/pages/ApplicationFormPage').then((m) => ({ default: m.ApplicationFormPage }))
)
const ApplicationDetailPage = lazy(() =>
  import('@/pages/ApplicationDetailPage').then((m) => ({ default: m.ApplicationDetailPage }))
)
const NotFoundPage = lazy(() => import('@/pages/NotFoundPage'))

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      gcTime: 5 * 60_000,
      retry: 1,
      retryDelay: 1_000,
      refetchOnWindowFocus: false,
    },
  },
})

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <ErrorBoundary>
          <Layout>
            <Routes>
              <Route path="/" element={<Navigate to="/applications" replace />} />
              <Route
                path="/applications"
                element={
                  <Suspense fallback={<ListPageSkeleton />}>
                    <ApplicationListPage />
                  </Suspense>
                }
              />
              <Route
                path="/applications/new"
                element={
                  <Suspense fallback={<FormPageSkeleton />}>
                    <ApplicationFormPage />
                  </Suspense>
                }
              />
              <Route
                path="/applications/:id"
                element={
                  <Suspense fallback={<DetailPageSkeleton />}>
                    <ApplicationDetailPage />
                  </Suspense>
                }
              />
              <Route
                path="/applications/:id/edit"
                element={
                  <Suspense fallback={<FormPageSkeleton />}>
                    <ApplicationFormPage />
                  </Suspense>
                }
              />
              <Route
                path="*"
                element={
                  <Suspense fallback={null}>
                    <NotFoundPage />
                  </Suspense>
                }
              />
            </Routes>
          </Layout>
        </ErrorBoundary>
        <Toaster position="top-right" richColors closeButton />
      </BrowserRouter>
    </QueryClientProvider>
  )
}
