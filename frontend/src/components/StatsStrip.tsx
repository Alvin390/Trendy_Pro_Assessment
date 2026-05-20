import { FileText, Clock, Search, CheckCircle } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { ApplicationStats } from '@/types/application'

interface StatCard {
  label: string
  value: number
  icon: React.ReactNode
  colorClass: string
  bgClass: string
}

function buildCards(stats: ApplicationStats): StatCard[] {
  return [
    {
      label: 'Total',
      value: stats.total,
      icon: <FileText className="w-4 h-4" />,
      colorClass: 'text-slate-600',
      bgClass: 'bg-slate-100',
    },
    {
      label: 'Pending Review',
      value: stats.submitted + stats.under_review,
      icon: <Clock className="w-4 h-4" />,
      colorClass: 'text-amber-600',
      bgClass: 'bg-amber-50',
    },
    {
      label: 'Need Info',
      value: stats.need_more_information,
      icon: <Search className="w-4 h-4" />,
      colorClass: 'text-orange-600',
      bgClass: 'bg-orange-50',
    },
    {
      label: 'Approved',
      value: stats.approved,
      icon: <CheckCircle className="w-4 h-4" />,
      colorClass: 'text-emerald-600',
      bgClass: 'bg-emerald-50',
    },
  ]
}

interface StatsStripProps {
  stats: ApplicationStats
  loading?: boolean
}

function StatCardSkeleton() {
  return (
    <div className="rounded-xl border border-slate-100 bg-white px-4 py-3 flex items-center gap-3 animate-pulse">
      <div className="w-8 h-8 rounded-lg bg-slate-100 flex-shrink-0" />
      <div className="space-y-1.5">
        <div className="h-5 w-8 bg-slate-200 rounded" />
        <div className="h-3 w-20 bg-slate-100 rounded" />
      </div>
    </div>
  )
}

export default function StatsStrip({ stats, loading }: StatsStripProps) {
  if (loading) {
    return (
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {Array.from({ length: 4 }).map((_, i) => <StatCardSkeleton key={i} />)}
      </div>
    )
  }

  const cards = buildCards(stats)

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
      {cards.map((card) => (
        <div
          key={card.label}
          className="rounded-xl border border-slate-100 bg-white px-4 py-3 flex items-center gap-3 shadow-sm"
        >
          <div className={cn('w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0', card.bgClass, card.colorClass)}>
            {card.icon}
          </div>
          <div>
            <p className="text-lg font-bold text-slate-800 leading-none">{card.value}</p>
            <p className="text-xs text-slate-500 mt-0.5">{card.label}</p>
          </div>
        </div>
      ))}
    </div>
  )
}
