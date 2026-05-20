from datetime import datetime
from typing import List, Optional
from ninja import Schema
from pydantic import EmailStr, field_validator
from applications.models import ApplicationType, ApplicationStatus


class ApplicationCreateSchema(Schema):
    applicant_name: str
    applicant_email: EmailStr
    company_name: str
    application_type: ApplicationType
    description: str

    @field_validator("applicant_name", "company_name", "description")
    @classmethod
    def must_not_be_blank(cls, v: str) -> str:
        if not v or not v.strip():
            raise ValueError("This field cannot be blank.")
        return v.strip()


class ApplicationUpdateSchema(Schema):
    applicant_name: Optional[str] = None
    applicant_email: Optional[EmailStr] = None
    company_name: Optional[str] = None
    application_type: Optional[ApplicationType] = None
    description: Optional[str] = None

    @field_validator("applicant_name", "company_name", "description")
    @classmethod
    def must_not_be_blank_if_provided(cls, v: Optional[str]) -> Optional[str]:
        if v is not None and not v.strip():
            raise ValueError("This field cannot be blank.")
        return v.strip() if v else v


class ApplicationOutSchema(Schema):
    id: int
    tracking_number: str
    applicant_name: str
    applicant_email: str
    company_name: str
    application_type: str
    description: str
    status: str
    reviewer_comment: str
    created_at: datetime
    updated_at: datetime
    submitted_at: Optional[datetime]
    reviewed_at: Optional[datetime]


class ApplicationListItemSchema(Schema):
    id: int
    tracking_number: str
    applicant_name: str
    company_name: str
    application_type: str
    status: str
    created_at: datetime


class ApplicationFilterSchema(Schema):
    search: Optional[str] = None
    status: Optional[str] = None
    application_type: Optional[str] = None
    page: int = 1
    page_size: int = 20

    @field_validator("page")
    @classmethod
    def page_must_be_positive(cls, v: int) -> int:
        return max(1, v)

    @field_validator("page_size")
    @classmethod
    def page_size_must_be_sane(cls, v: int) -> int:
        return max(1, min(100, v))


class PaginatedApplicationListSchema(Schema):
    count: int
    total_pages: int
    page: int
    page_size: int
    results: List[ApplicationListItemSchema]


class ApplicationStatsSchema(Schema):
    total: int
    draft: int
    submitted: int
    under_review: int
    need_more_information: int
    approved: int
    rejected: int


class ReviewDecisionSchema(Schema):
    status: ApplicationStatus
    reviewer_comment: Optional[str] = ""

    @field_validator("status")
    @classmethod
    def must_be_a_decision_status(cls, v: ApplicationStatus) -> ApplicationStatus:
        allowed = {
            ApplicationStatus.APPROVED,
            ApplicationStatus.REJECTED,
            ApplicationStatus.NEED_MORE_INFORMATION,
        }
        if v not in allowed:
            raise ValueError(
                "Decision must be one of: Approved, Rejected, Need More Information."
            )
        return v


class ErrorSchema(Schema):
    detail: str
