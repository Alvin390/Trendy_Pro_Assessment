import type React from 'react'
import { cn } from '@/lib/utils'

function Shimmer({ className, style }: { className?: string; style?: React.CSSProperties }) {
  return (
    <div
      className={cn('animate-pulse rounded bg-slate-200', className)}
      style={style}
    />
  )
}

export function ListPageSkeleton() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <Shimmer className="h-7 w-40" />
          <Shimmer className="h-4 w-24" />
        </div>
        <Shimmer className="h-9 w-36" />
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="rounded-xl border border-slate-100 bg-white px-4 py-3 flex items-center gap-3">
            <Shimmer className="w-8 h-8 rounded-lg flex-shrink-0" />
            <div className="space-y-1.5">
              <Shimmer className="h-5 w-8" />
              <Shimmer className="h-3 w-20" />
            </div>
          </div>
        ))}
      </div>

      <div className="flex gap-3">
        <Shimmer className="h-9 flex-1 rounded-lg" />
        <Shimmer className="h-9 w-40 rounded-lg" />
      </div>

      <div className="rounded-xl border border-slate-200 overflow-hidden bg-white shadow-sm">
        <div className="border-b border-slate-200 bg-slate-50 px-4 py-3 flex gap-4">
          {[120, 100, 100, 90, 80, 80].map((w, i) => (
            <Shimmer key={i} className="h-4" style={{ width: w }} />
          ))}
        </div>
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="border-b border-slate-100 px-4 py-3.5 flex gap-4 items-center">
            <Shimmer className="h-4 w-28" />
            <Shimmer className="h-4 w-24" />
            <Shimmer className="h-4 w-24" />
            <Shimmer className="h-4 w-20" />
            <Shimmer className="h-5 w-20 rounded-full" />
            <Shimmer className="h-4 w-20" />
          </div>
        ))}
      </div>
    </div>
  )
}

export function DetailPageSkeleton() {
  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <Shimmer className="h-9 w-9 rounded-md" />
        <div className="space-y-2">
          <Shimmer className="h-7 w-48" />
          <Shimmer className="h-4 w-32" />
        </div>
      </div>

      <div className="rounded-xl border border-blue-100 bg-blue-50/50 p-6">
        <div className="flex items-center justify-between">
          <div className="space-y-2">
            <Shimmer className="h-4 w-32" />
            <Shimmer className="h-3 w-56" />
          </div>
          <div className="flex gap-2">
            <Shimmer className="h-8 w-20 rounded-md" />
            <Shimmer className="h-8 w-24 rounded-md" />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
            <Shimmer className="h-5 w-40" />
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="flex justify-between py-3 border-b border-slate-100">
                <Shimmer className="h-4 w-24" />
                <Shimmer className="h-4 w-40" />
              </div>
            ))}
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-3">
            <Shimmer className="h-5 w-24" />
            <Shimmer className="h-4 w-full" />
            <Shimmer className="h-4 w-5/6" />
            <Shimmer className="h-4 w-4/6" />
          </div>
        </div>
        <div className="space-y-4">
          <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
            <Shimmer className="h-5 w-32" />
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="flex items-start gap-3">
                <Shimmer className="h-3 w-3 rounded-full mt-1 flex-shrink-0" />
                <div className="space-y-1 flex-1">
                  <Shimmer className="h-4 w-24" />
                  <Shimmer className="h-3 w-32" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

export function FormPageSkeleton() {
  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <Shimmer className="h-9 w-9 rounded-md" />
        <Shimmer className="h-7 w-44" />
      </div>
      <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-5">
        <div className="space-y-1">
          <Shimmer className="h-5 w-40" />
          <Shimmer className="h-4 w-64" />
        </div>
        <div className="grid grid-cols-2 gap-5">
          <div className="space-y-1.5">
            <Shimmer className="h-4 w-28" />
            <Shimmer className="h-9 w-full rounded-md" />
          </div>
          <div className="space-y-1.5">
            <Shimmer className="h-4 w-28" />
            <Shimmer className="h-9 w-full rounded-md" />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-5">
          <div className="space-y-1.5">
            <Shimmer className="h-4 w-28" />
            <Shimmer className="h-9 w-full rounded-md" />
          </div>
          <div className="space-y-1.5">
            <Shimmer className="h-4 w-28" />
            <Shimmer className="h-9 w-full rounded-md" />
          </div>
        </div>
        <div className="space-y-1.5">
          <Shimmer className="h-4 w-20" />
          <Shimmer className="h-28 w-full rounded-md" />
        </div>
      </div>
    </div>
  )
}
