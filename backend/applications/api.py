from math import ceil
from typing import List
from django.db.models import Count, Q
from django.shortcuts import get_object_or_404
from django.utils import timezone
from ninja import Router, Query
from applications.models import Application, ApplicationStatus
from applications.schemas import (
    ApplicationCreateSchema,
    ApplicationUpdateSchema,
    ApplicationOutSchema,
    ApplicationListItemSchema,
    ApplicationFilterSchema,
    PaginatedApplicationListSchema,
    ApplicationStatsSchema,
    ReviewDecisionSchema,
    ErrorSchema,
)

router = Router(tags=["Applications"])

LIST_FIELDS = (
    "id", "tracking_number", "applicant_name", "company_name",
    "application_type", "status", "created_at",
)


@router.get("/stats", response=ApplicationStatsSchema, summary="Get application status counts")
def get_stats(request):
    counts = {
        row["status"]: row["total"]
        for row in Application.objects.values("status").annotate(total=Count("id"))
    }
    return {
        "total": sum(counts.values()),
        "draft": counts.get(ApplicationStatus.DRAFT, 0),
        "submitted": counts.get(ApplicationStatus.SUBMITTED, 0),
        "under_review": counts.get(ApplicationStatus.UNDER_REVIEW, 0),
        "need_more_information": counts.get(ApplicationStatus.NEED_MORE_INFORMATION, 0),
        "approved": counts.get(ApplicationStatus.APPROVED, 0),
        "rejected": counts.get(ApplicationStatus.REJECTED, 0),
    }


@router.post("/", response={201: ApplicationOutSchema}, summary="Create a draft application")
def create_application(request, payload: ApplicationCreateSchema):
    app = Application.objects.create(**payload.dict())
    return 201, app


@router.get("/", response=PaginatedApplicationListSchema, summary="List applications with filters and pagination")
def list_applications(request, filters: ApplicationFilterSchema = Query(...)):
    qs = Application.objects.only(*LIST_FIELDS)

    if filters.search:
        term = filters.search.strip()
        qs = qs.filter(
            Q(applicant_name__icontains=term)
            | Q(company_name__icontains=term)
            | Q(tracking_number__icontains=term)
        )

    if filters.status:
        qs = qs.filter(status=filters.status)

    if filters.application_type:
        qs = qs.filter(application_type=filters.application_type)

    count = qs.count()
    total_pages = max(1, ceil(count / filters.page_size))
    page = min(filters.page, total_pages)
    offset = (page - 1) * filters.page_size
    results = list(qs.order_by("-created_at")[offset: offset + filters.page_size])

    return {
        "count": count,
        "total_pages": total_pages,
        "page": page,
        "page_size": filters.page_size,
        "results": results,
    }


@router.get(
    "/{application_id}",
    response={200: ApplicationOutSchema, 404: ErrorSchema},
    summary="Get application details",
)
def get_application(request, application_id: int):
    app = get_object_or_404(Application, id=application_id)
    return 200, app


@router.patch(
    "/{application_id}",
    response={200: ApplicationOutSchema, 422: ErrorSchema, 404: ErrorSchema},
    summary="Update a draft or 'Need More Information' application",
)
def update_application(request, application_id: int, payload: ApplicationUpdateSchema):
    app = get_object_or_404(Application, id=application_id)

    editable_statuses = {ApplicationStatus.DRAFT, ApplicationStatus.NEED_MORE_INFORMATION}
    if app.status not in editable_statuses:
        return 422, {"detail": f"Only Draft or Need More Information applications can be edited. Current status: {app.status}."}

    for field, value in payload.dict(exclude_unset=True).items():
        setattr(app, field, value)
    app.save()
    return 200, app


@router.post(
    "/{application_id}/submit",
    response={200: ApplicationOutSchema, 422: ErrorSchema, 404: ErrorSchema},
    summary="Submit a draft application",
)
def submit_application(request, application_id: int):
    app = get_object_or_404(Application, id=application_id)

    submittable_statuses = {ApplicationStatus.DRAFT, ApplicationStatus.NEED_MORE_INFORMATION}
    if app.status not in submittable_statuses:
        return 422, {"detail": f"Only Draft or Need More Information applications can be submitted. Current status: {app.status}."}

    app.status = ApplicationStatus.SUBMITTED
    app.submitted_at = timezone.now()
    app.save()
    return 200, app


@router.post(
    "/{application_id}/start-review",
    response={200: ApplicationOutSchema, 422: ErrorSchema, 404: ErrorSchema},
    summary="Move a submitted application to Under Review",
)
def start_review(request, application_id: int):
    app = get_object_or_404(Application, id=application_id)

    if app.status != ApplicationStatus.SUBMITTED:
        return 422, {"detail": f"Only Submitted applications can be moved to Under Review. Current status: {app.status}."}

    app.status = ApplicationStatus.UNDER_REVIEW
    app.save()
    return 200, app


@router.post(
    "/{application_id}/decision",
    response={200: ApplicationOutSchema, 422: ErrorSchema, 404: ErrorSchema},
    summary="Record a reviewer decision on an application under review",
)
def record_decision(request, application_id: int, payload: ReviewDecisionSchema):
    app = get_object_or_404(Application, id=application_id)

    if app.status != ApplicationStatus.UNDER_REVIEW:
        return 422, {"detail": f"Only Under Review applications can receive a decision. Current status: {app.status}."}

    comment_required = {ApplicationStatus.REJECTED, ApplicationStatus.NEED_MORE_INFORMATION}
    if payload.status in comment_required and not (payload.reviewer_comment or "").strip():
        return 422, {"detail": "A reviewer comment is required when rejecting or requesting more information."}

    app.status = payload.status
    app.reviewer_comment = payload.reviewer_comment or ""
    app.reviewed_at = timezone.now()
    app.save()
    return 200, app
