import { useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { applicationsApi } from '@/api/applications'
import type { ReviewDecisionPayload } from '@/types/application'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { cn } from '@/lib/utils'

type Decision = 'Approved' | 'Rejected' | 'Need More Information'

interface ReviewDecisionModalProps {
  applicationId: number
  trackingNumber: string
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess: () => void
}

const decisionOptions: { value: Decision; label: string; description: string; color: string }[] = [
  {
    value: 'Approved',
    label: 'Approve',
    description: 'Application meets all requirements.',
    color: 'border-emerald-300 bg-emerald-50 text-emerald-800 data-[selected=true]:border-emerald-500 data-[selected=true]:ring-2 data-[selected=true]:ring-emerald-300',
  },
  {
    value: 'Need More Information',
    label: 'Request More Info',
    description: 'Return to applicant for additional details.',
    color: 'border-amber-300 bg-amber-50 text-amber-800 data-[selected=true]:border-amber-500 data-[selected=true]:ring-2 data-[selected=true]:ring-amber-300',
  },
  {
    value: 'Rejected',
    label: 'Reject',
    description: 'Application does not meet requirements.',
    color: 'border-red-300 bg-red-50 text-red-800 data-[selected=true]:border-red-500 data-[selected=true]:ring-2 data-[selected=true]:ring-red-300',
  },
]

export function ReviewDecisionModal({
  applicationId,
  trackingNumber,
  open,
  onOpenChange,
  onSuccess,
}: ReviewDecisionModalProps) {
  const queryClient = useQueryClient()
  const [decision, setDecision] = useState<Decision | null>(null)
  const [comment, setComment] = useState('')
  const [commentError, setCommentError] = useState('')

  const requiresComment = decision === 'Rejected' || decision === 'Need More Information'

  const decisionMutation = useMutation({
    mutationFn: (payload: ReviewDecisionPayload) =>
      applicationsApi.recordDecision(applicationId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['applications'] })
      queryClient.invalidateQueries({ queryKey: ['applications', applicationId] })
      queryClient.invalidateQueries({ queryKey: ['applications-stats'] })
      toast.success('Decision recorded successfully.')
      onSuccess()
      handleClose()
    },
    onError: (err: Error) => toast.error(err.message),
  })

  const handleClose = () => {
    setDecision(null)
    setComment('')
    setCommentError('')
    onOpenChange(false)
  }

  const handleSubmit = () => {
    if (!decision) return
    if (requiresComment && !comment.trim()) {
      setCommentError('A comment is required for this decision.')
      return
    }
    setCommentError('')
    decisionMutation.mutate({ status: decision, reviewer_comment: comment })
  }

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Record Reviewer Decision</DialogTitle>
          <DialogDescription>
            Application <span className="font-mono font-medium text-slate-700">{trackingNumber}</span>
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="space-y-2">
            <Label>Decision</Label>
            <div className="flex flex-col gap-2">
              {decisionOptions.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  data-selected={decision === option.value}
                  className={cn(
                    'flex flex-col items-start rounded-lg border p-3 text-left transition-all cursor-pointer',
                    option.color
                  )}
                  onClick={() => setDecision(option.value)}
                >
                  <span className="font-medium text-sm">{option.label}</span>
                  <span className="text-xs opacity-70">{option.description}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="reviewer_comment">
              Reviewer Comment
              {requiresComment && <span className="text-red-500 ml-1">*</span>}
            </Label>
            <Textarea
              id="reviewer_comment"
              rows={3}
              value={comment}
              onChange={(e) => {
                setComment(e.target.value)
                if (e.target.value.trim()) setCommentError('')
              }}
              placeholder={
                requiresComment
                  ? 'Comment is required for this decision...'
                  : 'Optional notes for the applicant...'
              }
            />
            {commentError && <p className="text-xs text-red-600">{commentError}</p>}
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={handleClose}>
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            loading={decisionMutation.isPending}
            disabled={!decision}
          >
            Submit Decision
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
