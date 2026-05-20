import { memo, useState, useCallback } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { format } from 'date-fns'
import { toast } from 'sonner'
import { ArrowLeft, Edit, Send, Play, MessageSquare, CheckCircle, XCircle, Copy, Check } from 'lucide-react'
import { applicationsApi } from '@/api/applications'
import type { Application } from '@/types/application'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { StatusBadge } from '@/components/StatusBadge'
import { ReviewDecisionModal } from '@/components/ReviewDecisionModal'
import { DetailPageSkeleton } from '@/components/SkeletonLoader'
import { ErrorState } from '@/components/ErrorState'
import WorkflowStepper from '@/components/WorkflowStepper'
import ConfirmDialog from '@/components/ConfirmDialog'

const DetailRow = memo(function DetailRow({
  label,
  value,
}: {
  label: string
  value: string | null | undefined
}) {
  return (
    <div className="py-3 sm:grid sm:grid-cols-3 sm:gap-4 border-b border-slate-100 last:border-0">
      <dt className="text-sm font-medium text-slate-500">{label}</dt>
      <dd className="mt-1 text-sm text-slate-900 sm:col-span-2 sm:mt-0 break-words">
        {value || <span className="text-slate-400 italic">Not provided</span>}
      </dd>
    </div>
  )
})

const TimelineItem = memo(function TimelineItem({
  label,
  date,
  active,
}: {
  label: string
  date: string | null
  active: boolean
}) {
  return (
    <div className="flex items-start gap-3">
      <div
        className={`mt-0.5 h-3 w-3 rounded-full border-2 flex-shrink-0 ${
          active ? 'bg-primary border-primary' : 'bg-white border-slate-300'
        }`}
      />
      <div>
        <p className={`text-sm font-medium ${active ? 'text-slate-900' : 'text-slate-400'}`}>
          {label}
        </p>
        {date && (
          <p className="text-xs text-slate-400 mt-0.5 tabular-nums">
            {format(new Date(date), "d MMM yyyy 'at' HH:mm")}
          </p>
        )}
      </div>
    </div>
  )
})

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false)

  const handleCopy = () => {
    navigator.clipboard.writeText(text).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    })
  }

  return (
    <button
      onClick={handleCopy}
      className="ml-1.5 inline-flex items-center gap-1 text-xs text-slate-400 hover:text-primary transition-colors"
      title="Copy tracking number"
    >
      {copied ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
    </button>
  )
}

export function ApplicationDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [reviewModalOpen, setReviewModalOpen] = useState(false)
  const [submitConfirmOpen, setSubmitConfirmOpen] = useState(false)
  const [startReviewConfirmOpen, setStartReviewConfirmOpen] = useState(false)
  const numericId = Number(id)

  const { data: app, isLoading, isError, error, refetch, isFetching } = useQuery({
    queryKey: ['applications', numericId],
    queryFn: () => applicationsApi.get(numericId),
  })

  const submitMutation = useMutation({
    mutationFn: () => applicationsApi.submit(numericId),
    onMutate: async () => {
      await queryClient.cancelQueries({ queryKey: ['applications', numericId] })
      const previous = queryClient.getQueryData<Application>(['applications', numericId])
      if (previous) {
        queryClient.setQueryData(['applications', numericId], {
          ...previous,
          status: 'Submitted',
          submitted_at: new Date().toISOString(),
        })
      }
      return { previous }
    },
    onError: (err: Error, _vars, context) => {
      if (context?.previous) {
        queryClient.setQueryData(['applications', numericId], context.previous)
      }
      toast.error(err.message)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['applications'] })
      queryClient.invalidateQueries({ queryKey: ['applications-stats'] })
      queryClient.invalidateQueries({ queryKey: ['applications', numericId] })
      toast.success('Application submitted successfully.')
      setSubmitConfirmOpen(false)
    },
  })

  const startReviewMutation = useMutation({
    mutationFn: () => applicationsApi.startReview(numericId),
    onMutate: async () => {
      await queryClient.cancelQueries({ queryKey: ['applications', numericId] })
      const previous = queryClient.getQueryData<Application>(['applications', numericId])
      if (previous) {
        queryClient.setQueryData(['applications', numericId], {
          ...previous,
          status: 'Under Review',
        })
      }
      return { previous }
    },
    onError: (err: Error, _vars, context) => {
      if (context?.previous) {
        queryClient.setQueryData(['applications', numericId], context.previous)
      }
      toast.error(err.message)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['applications'] })
      queryClient.invalidateQueries({ queryKey: ['applications-stats'] })
      queryClient.invalidateQueries({ queryKey: ['applications', numericId] })
      toast.success('Application moved to Under Review.')
      setStartReviewConfirmOpen(false)
    },
  })

  const handleOpenReviewModal = useCallback(() => setReviewModalOpen(true), [])

  if (isLoading) {
    return <DetailPageSkeleton />
  }

  if (isError || !app) {
    return (
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={() => navigate('/applications')}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <h1 className="text-2xl font-semibold text-slate-900">Application</h1>
        </div>
        <ErrorState
          title="Could not load application"
          message={(error as Error)?.message ?? 'This application could not be found.'}
          onRetry={() => refetch()}
          retrying={isFetching}
        />
      </div>
    )
  }

  const isDraft = app.status === 'Draft'
  const isSubmitted = app.status === 'Submitted'
  const isUnderReview = app.status === 'Under Review'
  const isNeedMoreInfo = app.status === 'Need More Information'
  const isTerminal = app.status === 'Approved' || app.status === 'Rejected'

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" onClick={() => navigate('/applications')}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-3 flex-wrap">
            <h1 className="text-2xl font-semibold text-slate-900 truncate">{app.applicant_name}</h1>
            <StatusBadge status={app.status} />
          </div>
          <div className="flex items-center mt-0.5">
            <p className="text-sm text-slate-500 font-mono">{app.tracking_number}</p>
            <CopyButton text={app.tracking_number} />
          </div>
        </div>
      </div>

      {/* Workflow progress stepper */}
      <div className="rounded-xl border border-slate-100 bg-white px-6 py-5 shadow-sm flex justify-center overflow-x-auto">
        <WorkflowStepper currentStatus={app.status} />
      </div>

      {/* Action Bar */}
      {!isTerminal && (
        <Card className="border-blue-100 bg-blue-50/40">
          <CardContent className="py-4 px-6">
            <div className="flex items-center justify-between flex-wrap gap-3">
              <div>
                <p className="text-sm font-medium text-slate-700">Available Actions</p>
                <p className="text-xs text-slate-500 mt-0.5">
                  {isDraft && 'This application is a draft. You can edit it or submit it for review.'}
                  {isSubmitted && 'This application has been submitted and is awaiting review.'}
                  {isUnderReview && 'This application is under review. Record your decision below.'}
                  {isNeedMoreInfo && 'More information was requested. Edit and resubmit when ready.'}
                </p>
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                {(isDraft || isNeedMoreInfo) && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => navigate(`/applications/${app.id}/edit`)}
                  >
                    <Edit className="h-3.5 w-3.5" />
                    Edit
                  </Button>
                )}
                {(isDraft || isNeedMoreInfo) && (
                  <Button
                    size="sm"
                    onClick={() => setSubmitConfirmOpen(true)}
                    disabled={submitMutation.isPending}
                  >
                    <Send className="h-3.5 w-3.5" />
                    {isNeedMoreInfo ? 'Resubmit' : 'Submit'}
                  </Button>
                )}
                {isSubmitted && (
                  <Button
                    size="sm"
                    onClick={() => setStartReviewConfirmOpen(true)}
                    disabled={startReviewMutation.isPending}
                  >
                    <Play className="h-3.5 w-3.5" />
                    Start Review
                  </Button>
                )}
                {isUnderReview && (
                  <Button size="sm" onClick={handleOpenReviewModal}>
                    <MessageSquare className="h-3.5 w-3.5" />
                    Record Decision
                  </Button>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Status banners */}
      {app.status === 'Approved' && (
        <div className="flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-5 py-4">
          <CheckCircle className="h-5 w-5 text-emerald-500 flex-shrink-0" />
          <div>
            <p className="text-sm font-semibold text-emerald-800">Application Approved</p>
            {app.reviewer_comment && (
              <p className="text-sm text-emerald-700 mt-0.5">{app.reviewer_comment}</p>
            )}
          </div>
        </div>
      )}
      {app.status === 'Rejected' && (
        <div className="flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 px-5 py-4">
          <XCircle className="h-5 w-5 text-red-500 flex-shrink-0" />
          <div>
            <p className="text-sm font-semibold text-red-800">Application Rejected</p>
            {app.reviewer_comment && (
              <p className="text-sm text-red-700 mt-0.5">{app.reviewer_comment}</p>
            )}
          </div>
        </div>
      )}
      {isNeedMoreInfo && app.reviewer_comment && (
        <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 px-5 py-4">
          <MessageSquare className="h-5 w-5 text-amber-500 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-semibold text-amber-800">Reviewer Notes</p>
            <p className="text-sm text-amber-700 mt-0.5">{app.reviewer_comment}</p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Application Information</CardTitle>
            </CardHeader>
            <CardContent>
              <dl>
                <DetailRow label="Applicant Name" value={app.applicant_name} />
                <DetailRow label="Email" value={app.applicant_email} />
                <DetailRow label="Company" value={app.company_name} />
                <DetailRow label="Type" value={app.application_type} />
              </dl>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Description</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-slate-700 whitespace-pre-wrap leading-relaxed">
                {app.description}
              </p>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Status Timeline</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="relative flex flex-col gap-4 pl-2">
                <div className="absolute left-[5px] top-3 bottom-3 w-px bg-slate-200" />
                <TimelineItem label="Draft Created" date={app.created_at} active={true} />
                <TimelineItem
                  label="Submitted"
                  date={app.submitted_at}
                  active={Boolean(app.submitted_at)}
                />
                <TimelineItem
                  label="Under Review"
                  date={null}
                  active={['Under Review', 'Need More Information', 'Approved', 'Rejected'].includes(app.status)}
                />
                <TimelineItem
                  label="Decision Made"
                  date={app.reviewed_at}
                  active={Boolean(app.reviewed_at)}
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Metadata</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div>
                <p className="text-xs text-slate-500">Tracking Number</p>
                <div className="flex items-center">
                  <p className="text-sm font-mono font-medium text-slate-900">{app.tracking_number}</p>
                  <CopyButton text={app.tracking_number} />
                </div>
              </div>
              <div>
                <p className="text-xs text-slate-500">Created</p>
                <p className="text-sm text-slate-900 tabular-nums">
                  {format(new Date(app.created_at), "d MMM yyyy 'at' HH:mm")}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Last Updated</p>
                <p className="text-sm text-slate-900 tabular-nums">
                  {format(new Date(app.updated_at), "d MMM yyyy 'at' HH:mm")}
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      <ReviewDecisionModal
        applicationId={app.id}
        trackingNumber={app.tracking_number}
        open={reviewModalOpen}
        onOpenChange={setReviewModalOpen}
        onSuccess={() => {
          queryClient.invalidateQueries({ queryKey: ['applications-stats'] })
        }}
      />

      <ConfirmDialog
        open={submitConfirmOpen}
        onOpenChange={setSubmitConfirmOpen}
        title="Submit application?"
        description="Once submitted, this application will be sent for review. You won't be able to edit it unless the reviewer requests more information."
        confirmLabel="Yes, submit"
        onConfirm={() => submitMutation.mutate()}
        loading={submitMutation.isPending}
      />

      <ConfirmDialog
        open={startReviewConfirmOpen}
        onOpenChange={setStartReviewConfirmOpen}
        title="Start reviewing this application?"
        description="This will move the application to 'Under Review' and signal that a reviewer is actively looking at it."
        confirmLabel="Start Review"
        onConfirm={() => startReviewMutation.mutate()}
        loading={startReviewMutation.isPending}
      />
    </div>
  )
}
