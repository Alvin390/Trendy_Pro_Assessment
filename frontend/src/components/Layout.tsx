import type { ReactNode } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { FileText } from 'lucide-react'
import { cn } from '@/lib/utils'

interface LayoutProps {
  children: ReactNode
}

export function Layout({ children }: LayoutProps) {
  const location = useLocation()
  const isApplicationsSection = location.pathname.startsWith('/applications')

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white shadow-sm">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex h-14 items-center justify-between">
            <Link to="/applications" className="flex items-center gap-2.5 font-semibold text-slate-900 hover:text-blue-600 transition-colors">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600">
                <FileText className="h-4 w-4 text-white" />
              </div>
              <span>WorkflowTracker</span>
            </Link>

            <nav className="flex items-center gap-1">
              <Link
                to="/applications"
                className={cn(
                  'rounded-md px-3 py-1.5 text-sm font-medium transition-colors',
                  isApplicationsSection
                    ? 'bg-blue-50 text-blue-700'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                )}
              >
                Applications
              </Link>
            </nav>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 sm:px-6 py-8">
        {children}
      </main>
    </div>
  )
}
