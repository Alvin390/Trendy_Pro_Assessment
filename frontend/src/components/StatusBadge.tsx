import { Badge } from '@/components/ui/badge'
import type { ApplicationStatus } from '@/types/application'

const statusConfig: Record<
  ApplicationStatus,
  { label: string; variant: 'draft' | 'submitted' | 'under-review' | 'need-more-info' | 'approved' | 'rejected' }
> = {
  Draft: { label: 'Draft', variant: 'draft' },
  Submitted: { label: 'Submitted', variant: 'submitted' },
  'Under Review': { label: 'Under Review', variant: 'under-review' },
  'Need More Information': { label: 'More Info Needed', variant: 'need-more-info' },
  Approved: { label: 'Approved', variant: 'approved' },
  Rejected: { label: 'Rejected', variant: 'rejected' },
}

interface StatusBadgeProps {
  status: ApplicationStatus
  className?: string
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const config = statusConfig[status]
  return (
    <Badge variant={config.variant} className={className}>
      {config.label}
    </Badge>
  )
}
