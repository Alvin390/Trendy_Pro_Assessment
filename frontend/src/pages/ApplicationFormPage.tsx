import { useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useForm, Controller, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'sonner'
import { ArrowLeft, Loader2, MessageSquare } from 'lucide-react'
import { applicationsApi } from '@/api/applications'
import { APPLICATION_TYPES } from '@/types/application'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { FormField } from '@/components/FormField'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { cn } from '@/lib/utils'

const DESCRIPTION_MAX = 2000

const schema = z.object({
  applicant_name: z.string().min(1, 'Applicant name is required'),
  applicant_email: z.email('Please enter a valid email address'),
  company_name: z.string().min(1, 'Company name is required'),
  application_type: z.enum([
    'Recordation',
    'Renewal',
    'Change of Ownership',
    'Change of Name',
    'Discontinuation',
  ] as const),
  description: z
    .string()
    .min(10, 'Please provide at least 10 characters of description')
    .max(DESCRIPTION_MAX, `Description must be ${DESCRIPTION_MAX} characters or less`),
})

type FormValues = z.infer<typeof schema>

export function ApplicationFormPage() {
  const navigate = useNavigate()
  const { id } = useParams<{ id: string }>()
  const queryClient = useQueryClient()
  const isEdit = Boolean(id)

  const { data: existing, isLoading: loadingExisting } = useQuery({
    queryKey: ['applications', Number(id)],
    queryFn: () => applicationsApi.get(Number(id)),
    enabled: isEdit,
  })

  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
  })

  const descriptionValue = useWatch({ control, name: 'description', defaultValue: '' })

  useEffect(() => {
    if (existing) {
      reset({
        applicant_name: existing.applicant_name,
        applicant_email: existing.applicant_email,
        company_name: existing.company_name,
        application_type: existing.application_type,
        description: existing.description,
      })
    }
  }, [existing, reset])

  const createMutation = useMutation({
    mutationFn: applicationsApi.create,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['applications'] })
      queryClient.invalidateQueries({ queryKey: ['applications-stats'] })
      toast.success('Draft application created successfully.')
      navigate(`/applications/${data.id}`)
    },
    onError: (err: Error) => toast.error(err.message),
  })

  const updateMutation = useMutation({
    mutationFn: (values: FormValues) => applicationsApi.update(Number(id), values),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['applications'] })
      queryClient.invalidateQueries({ queryKey: ['applications', Number(id)] })
      toast.success('Application updated.')
      navigate(`/applications/${id}`)
    },
    onError: (err: Error) => toast.error(err.message),
  })

  const onSubmit = (values: FormValues) => {
    if (isEdit) {
      updateMutation.mutate(values)
    } else {
      createMutation.mutate(values)
    }
  }

  const isBusy = isSubmitting || createMutation.isPending || updateMutation.isPending
  const isNMI = existing?.status === 'Need More Information'

  if (isEdit && loadingExisting) {
    return (
      <div className="flex items-center justify-center py-24">
        <Loader2 className="h-8 w-8 animate-spin text-slate-400" />
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => navigate(isEdit ? `/applications/${id}` : '/applications')}
        >
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">
            {isEdit ? 'Edit Application' : 'New Application'}
          </h1>
          {isEdit && existing && (
            <p className="text-sm text-slate-500 mt-0.5 font-mono">{existing.tracking_number}</p>
          )}
        </div>
      </div>

      {/* Reviewer notes banner shown when editing a Need More Information application */}
      {isNMI && existing?.reviewer_comment && (
        <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 px-5 py-4">
          <MessageSquare className="h-5 w-5 text-amber-500 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-semibold text-amber-800">Reviewer requested more information</p>
            <p className="text-sm text-amber-700 mt-1 leading-relaxed">{existing.reviewer_comment}</p>
          </div>
        </div>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Application Details</CardTitle>
          <CardDescription>
            {isEdit
              ? 'Update the application details below. Changes are only allowed on drafts.'
              : 'Fill in the details to create a new draft application.'}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <FormField label="Applicant Name" htmlFor="applicant_name" error={errors.applicant_name?.message} required>
                <Input
                  id="applicant_name"
                  placeholder="Full name"
                  {...register('applicant_name')}
                />
              </FormField>

              <FormField label="Applicant Email" htmlFor="applicant_email" error={errors.applicant_email?.message} required>
                <Input
                  id="applicant_email"
                  type="email"
                  placeholder="email@company.com"
                  {...register('applicant_email')}
                />
              </FormField>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <FormField label="Company Name" htmlFor="company_name" error={errors.company_name?.message} required>
                <Input
                  id="company_name"
                  placeholder="Organisation or company"
                  {...register('company_name')}
                />
              </FormField>

              <FormField label="Application Type" error={errors.application_type?.message} required>
                <Controller
                  control={control}
                  name="application_type"
                  render={({ field }) => (
                    <Select onValueChange={field.onChange} value={field.value}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select a type" />
                      </SelectTrigger>
                      <SelectContent>
                        {APPLICATION_TYPES.map((type) => (
                          <SelectItem key={type} value={type}>
                            {type}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
              </FormField>
            </div>

            <FormField label="Description" htmlFor="description" error={errors.description?.message} required>
              <Textarea
                id="description"
                rows={5}
                placeholder="Describe the nature and purpose of this application..."
                {...register('description')}
              />
              <div className="flex justify-end mt-1">
                <span
                  className={cn(
                    'text-xs tabular-nums',
                    (descriptionValue?.length ?? 0) > DESCRIPTION_MAX * 0.9
                      ? 'text-amber-500'
                      : 'text-slate-400',
                    (descriptionValue?.length ?? 0) >= DESCRIPTION_MAX && 'text-red-500',
                  )}
                >
                  {descriptionValue?.length ?? 0} / {DESCRIPTION_MAX}
                </span>
              </div>
            </FormField>

            <div className="flex items-center justify-end gap-3 pt-2 border-t border-slate-100">
              <Button
                type="button"
                variant="outline"
                onClick={() => navigate(isEdit ? `/applications/${id}` : '/applications')}
              >
                Cancel
              </Button>
              <Button type="submit" loading={isBusy}>
                {isEdit ? 'Save Changes' : 'Save as Draft'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
