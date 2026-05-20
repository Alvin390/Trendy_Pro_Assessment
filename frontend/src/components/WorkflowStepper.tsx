import { Check } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { ApplicationStatus } from '@/types/application'

interface Step {
  label: string
  status: ApplicationStatus
}

const STEPS: Step[] = [
  { label: 'Draft', status: 'Draft' },
  { label: 'Submitted', status: 'Submitted' },
  { label: 'Under Review', status: 'Under Review' },
  { label: 'Decision', status: 'Approved' },
]

const STEP_ORDER: Record<ApplicationStatus, number> = {
  Draft: 0,
  Submitted: 1,
  'Under Review': 2,
  'Need More Information': 2,
  Approved: 3,
  Rejected: 3,
}

interface WorkflowStepperProps {
  currentStatus: ApplicationStatus
}

export default function WorkflowStepper({ currentStatus }: WorkflowStepperProps) {
  const currentIndex = STEP_ORDER[currentStatus] ?? 0
  const isFinalRejected = currentStatus === 'Rejected'
  const isNMI = currentStatus === 'Need More Information'

  return (
    <div className="flex items-center gap-0">
      {STEPS.map((step, i) => {
        const isDone = i < currentIndex
        const isActive = i === currentIndex
        const isLast = i === STEPS.length - 1

        let activeLabel = step.label
        if (isActive && isLast && isFinalRejected) activeLabel = 'Rejected'
        if (isActive && isLast && currentStatus === 'Approved') activeLabel = 'Approved'
        if (i === 2 && isActive && isNMI) activeLabel = 'Needs Info'

        let dotClass = 'bg-slate-200 text-slate-400 border-slate-200'
        if (isDone) dotClass = 'bg-primary text-white border-primary'
        if (isActive && !isFinalRejected) dotClass = 'bg-primary text-white border-primary ring-4 ring-primary/20'
        if (isActive && isFinalRejected) dotClass = 'bg-red-500 text-white border-red-500 ring-4 ring-red-500/20'
        if (isActive && isNMI) dotClass = 'bg-amber-500 text-white border-amber-500 ring-4 ring-amber-500/20'

        return (
          <div key={step.status} className="flex items-center">
            <div className="flex flex-col items-center gap-1.5">
              <div
                className={cn(
                  'w-8 h-8 rounded-full border-2 flex items-center justify-center text-xs font-semibold transition-all',
                  dotClass,
                )}
              >
                {isDone ? <Check className="w-4 h-4" strokeWidth={2.5} /> : <span>{i + 1}</span>}
              </div>
              <span
                className={cn(
                  'text-xs font-medium whitespace-nowrap',
                  isDone && 'text-primary',
                  isActive && !isFinalRejected && !isNMI && 'text-primary',
                  isActive && isFinalRejected && 'text-red-500',
                  isActive && isNMI && 'text-amber-600',
                  !isDone && !isActive && 'text-slate-400',
                )}
              >
                {activeLabel}
              </span>
            </div>
            {!isLast && (
              <div
                className={cn(
                  'h-0.5 w-12 sm:w-20 mx-1 mb-5 transition-all',
                  i < currentIndex ? 'bg-primary' : 'bg-slate-200',
                )}
              />
            )}
          </div>
        )
      })}
    </div>
  )
}
