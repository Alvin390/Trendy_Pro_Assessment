import pytest
from django.test import Client
from applications.models import Application, ApplicationStatus, ApplicationType

BASE = "/api/applications"

VALID_PAYLOAD = {
    "applicant_name": "Jane Doe",
    "applicant_email": "jane@example.com",
    "company_name": "Acme Corp",
    "application_type": ApplicationType.RENEWAL,
    "description": "Requesting a renewal of our existing license.",
}


def make_app(**kwargs):
    data = {**VALID_PAYLOAD, **kwargs}
    return Application.objects.create(**data)


@pytest.fixture
def client():
    return Client()


@pytest.mark.django_db
def test_create_application_returns_201(client):
    resp = client.post(BASE + "/", data=VALID_PAYLOAD, content_type="application/json")
    assert resp.status_code == 201
    body = resp.json()
    assert body["status"] == ApplicationStatus.DRAFT
    assert body["tracking_number"].startswith("APP-")


@pytest.mark.django_db
def test_create_application_rejects_blank_name(client):
    bad = {**VALID_PAYLOAD, "applicant_name": "   "}
    resp = client.post(BASE + "/", data=bad, content_type="application/json")
    assert resp.status_code == 422


@pytest.mark.django_db
def test_list_applications_returns_paginated_shape(client):
    make_app()
    make_app(applicant_name="Bob Smith", company_name="Beta Ltd")
    resp = client.get(BASE + "/")
    assert resp.status_code == 200
    body = resp.json()
    assert "results" in body
    assert "count" in body
    assert "total_pages" in body
    assert body["count"] >= 2


@pytest.mark.django_db
def test_list_applications_search_filters_results(client):
    make_app(applicant_name="Alice Wonder", company_name="Wonderland Inc")
    make_app(applicant_name="Bob Builder", company_name="Construction Co")
    resp = client.get(BASE + "/?search=alice")
    assert resp.status_code == 200
    body = resp.json()
    names = [r["applicant_name"] for r in body["results"]]
    assert all("Alice" in n for n in names)


@pytest.mark.django_db
def test_get_application_returns_correct_record(client):
    app = make_app()
    resp = client.get(f"{BASE}/{app.id}")
    assert resp.status_code == 200
    assert resp.json()["tracking_number"] == app.tracking_number


@pytest.mark.django_db
def test_get_nonexistent_application_returns_404(client):
    resp = client.get(f"{BASE}/999999")
    assert resp.status_code == 404


@pytest.mark.django_db
def test_submit_application_changes_status(client):
    app = make_app()
    resp = client.post(f"{BASE}/{app.id}/submit")
    assert resp.status_code == 200
    assert resp.json()["status"] == ApplicationStatus.SUBMITTED
    assert resp.json()["submitted_at"] is not None


@pytest.mark.django_db
def test_full_workflow_draft_to_approved(client):
    # create -> submit -> start-review -> decision approved
    create_resp = client.post(BASE + "/", data=VALID_PAYLOAD, content_type="application/json")
    app_id = create_resp.json()["id"]

    client.post(f"{BASE}/{app_id}/submit")
    client.post(f"{BASE}/{app_id}/start-review")

    decision_resp = client.post(
        f"{BASE}/{app_id}/decision",
        data={"status": ApplicationStatus.APPROVED, "reviewer_comment": "Looks good."},
        content_type="application/json",
    )
    assert decision_resp.status_code == 200
    body = decision_resp.json()
    assert body["status"] == ApplicationStatus.APPROVED
    assert body["reviewed_at"] is not None


@pytest.mark.django_db
def test_stats_endpoint_reflects_database_counts(client):
    make_app()
    submitted = make_app(applicant_name="Sub User", company_name="Sub Co")
    submitted.status = ApplicationStatus.SUBMITTED
    submitted.save()

    resp = client.get(BASE + "/stats")
    assert resp.status_code == 200
    body = resp.json()
    assert body["total"] >= 2
    assert body["draft"] >= 1
    assert body["submitted"] >= 1
