import { memo, useCallback, useState, useEffect } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { format } from 'date-fns'
import { Plus, FileText, Search, ChevronLeft, ChevronRight, X } from 'lucide-react'
import { applicationsApi } from '@/api/applications'
import type { ApplicationListItem, ApplicationStatus } from '@/types/application'
import { APPLICATION_STATUSES } from '@/types/application'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { StatusBadge } from '@/components/StatusBadge'
import { ListPageSkeleton } from '@/components/SkeletonLoader'
import { ErrorState } from '@/components/ErrorState'
import StatsStrip from '@/components/StatsStrip'
import { cn } from '@/lib/utils'

function useDebounce<T>(value: T, delay: number): T {
  const [debounced, setDebounced] = useState(value)
  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delay)
    return () => clearTimeout(id)
  }, [value, delay])
  return debounced
}

const ApplicationRow = memo(function ApplicationRow({
  app,
  onClick,
}: {
  app: ApplicationListItem
  onClick: (id: number) => void
}) {
  return (
    <tr
      className="hover:bg-slate-50 cursor-pointer transition-colors group"
      onClick={() => onClick(app.id)}
    >
      <td className="px-4 py-3.5 font-mono text-xs font-medium text-blue-600">
        {app.tracking_number}
      </td>
      <td className="px-4 py-3.5 font-medium text-slate-900">{app.applicant_name}</td>
      <td className="px-4 py-3.5 text-slate-600">{app.company_name}</td>
      <td className="px-4 py-3.5 text-slate-500 hidden sm:table-cell">{app.application_type}</td>
      <td className="px-4 py-3.5">
        <StatusBadge status={app.status} />
      </td>
      <td className="px-4 py-3.5 text-slate-400 tabular-nums text-xs hidden md:table-cell">
        {format(new Date(app.created_at), 'dd MMM yyyy')}
      </td>
    </tr>
  )
})

const STATUS_FILTER_TABS: Array<{ label: string; value: string }> = [
  { label: 'All', value: '' },
  ...APPLICATION_STATUSES.map((s) => ({ label: s, value: s })),
]

export function ApplicationListPage() {
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()

  const searchInput = searchParams.get('search') ?? ''
  const activeStatus = searchParams.get('status') ?? ''
  const currentPage = Number(searchParams.get('page') ?? '1')

  const [localSearch, setLocalSearch] = useState(searchInput)
  const debouncedSearch = useDebounce(localSearch, 300)

  // Sync debounced search back to URL
  useEffect(() => {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev)
        if (debouncedSearch) {
          next.set('search', debouncedSearch)
        } else {
          next.delete('search')
        }
        next.set('page', '1')
        return next
      },
      { replace: true },
    )
  }, [debouncedSearch, setSearchParams])

  const setStatus = useCallback(
    (status: string) => {
      setSearchParams((prev) => {
        const next = new URLSearchParams(prev)
        if (status) next.set('status', status)
        else next.delete('status')
        next.set('page', '1')
        return next
      })
    },
    [setSearchParams],
  )

  const setPage = useCallback(
    (page: number) => {
      setSearchParams((prev) => {
        const next = new URLSearchParams(prev)
        next.set('page', String(page))
        return next
      })
    },
    [setSearchParams],
  )

  const filters = {
    search: debouncedSearch || undefined,
    status: activeStatus || undefined,
    page: currentPage,
    page_size: 20,
  }

  const { data, isLoading, isError, error, refetch, isFetching } = useQuery({
    queryKey: ['applications', filters],
    queryFn: () => applicationsApi.list(filters),
  })

  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ['applications-stats'],
    queryFn: applicationsApi.stats,
  })

  const handleRowClick = useCallback(
    (id: number) => {
      navigate(`/applications/${id}`)
    },
    [navigate],
  )

  const clearSearch = () => {
    setLocalSearch('')
  }

  if (isLoading && !data) {
    return <ListPageSkeleton />
  }

  const applications = data?.results ?? []
  const totalPages = data?.total_pages ?? 1
  const count = data?.count ?? 0

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Applications</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            {count} application{count !== 1 ? 's' : ''}
            {activeStatus ? ` with status "${activeStatus}"` : ''}
            {debouncedSearch ? ` matching "${debouncedSearch}"` : ''}
          </p>
        </div>
        <Button onClick={() => navigate('/applications/new')}>
          <Plus className="h-4 w-4" />
          New Application
        </Button>
      </div>

      {stats || statsLoading ? (
        <StatsStrip stats={stats!} loading={statsLoading} />
      ) : null}

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 pointer-events-none" />
          <Input
            className="pl-9 pr-9"
            placeholder="Search by name, company or tracking number..."
            value={localSearch}
            onChange={(e) => setLocalSearch(e.target.value)}
          />
          {localSearch && (
            <button
              onClick={clearSearch}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-none">
        {STATUS_FILTER_TABS.map((tab) => (
          <button
            key={tab.value}
            onClick={() => setStatus(tab.value)}
            className={cn(
              'px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-all',
              activeStatus === tab.value
                ? 'bg-primary text-white shadow-sm'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200',
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {isError ? (
        <ErrorState
          title="Could not load applications"
          message={(error as Error).message}
          onRetry={() => refetch()}
          retrying={isFetching}
        />
      ) : applications.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 py-24 text-center">
          <div className="rounded-full bg-slate-100 p-4 mb-4">
            <FileText className="h-8 w-8 text-slate-400" />
          </div>
          {debouncedSearch || activeStatus ? (
            <>
              <h3 className="text-base font-medium text-slate-700">No results found</h3>
              <p className="text-sm text-slate-500 mt-1 mb-5">
                Try adjusting your search or filter.
              </p>
              <Button variant="outline" onClick={() => { clearSearch(); setStatus('') }}>
                Clear filters
              </Button>
            </>
          ) : (
            <>
              <h3 className="text-base font-medium text-slate-700">No applications yet</h3>
              <p className="text-sm text-slate-500 mt-1 mb-5 max-w-xs">
                Get started by creating your first application draft.
              </p>
              <Button onClick={() => navigate('/applications/new')}>
                <Plus className="h-4 w-4" />
                Create Application
              </Button>
            </>
          )}
        </div>
      ) : (
        <div className={cn('rounded-xl border border-slate-200 overflow-hidden bg-white shadow-sm transition-opacity', isFetching && 'opacity-60')}>
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50">
                <th className="px-4 py-3 text-left font-medium text-slate-500 text-xs tracking-wide">Tracking No.</th>
                <th className="px-4 py-3 text-left font-medium text-slate-500 text-xs tracking-wide">Applicant</th>
                <th className="px-4 py-3 text-left font-medium text-slate-500 text-xs tracking-wide">Company</th>
                <th className="px-4 py-3 text-left font-medium text-slate-500 text-xs tracking-wide hidden sm:table-cell">Type</th>
                <th className="px-4 py-3 text-left font-medium text-slate-500 text-xs tracking-wide">Status</th>
                <th className="px-4 py-3 text-left font-medium text-slate-500 text-xs tracking-wide hidden md:table-cell">Created</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {applications.map((app) => (
                <ApplicationRow key={app.id} app={app} onClick={handleRowClick} />
              ))}
            </tbody>
          </table>
        </div>
      )}

      {totalPages > 1 && (
        <div className="flex items-center justify-between pt-1">
          <p className="text-xs text-slate-500">
            Page {currentPage} of {totalPages}
          </p>
          <div className="flex items-center gap-1.5">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPage(currentPage - 1)}
              disabled={currentPage <= 1 || isFetching}
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
              const page = Math.max(1, Math.min(currentPage - 2, totalPages - 4)) + i
              return (
                <Button
                  key={page}
                  variant={page === currentPage ? 'default' : 'outline'}
                  size="sm"
                  className="w-8 px-0"
                  onClick={() => setPage(page)}
                  disabled={isFetching}
                >
                  {page}
                </Button>
              )
            })}
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPage(currentPage + 1)}
              disabled={currentPage >= totalPages || isFetching}
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
