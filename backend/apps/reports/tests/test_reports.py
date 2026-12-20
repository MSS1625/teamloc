import pytest

from apps.audit.models import AuditEntry
from apps.reports.models import Report

pytestmark = pytest.mark.django_db


def _create(client, token, **overrides):
    payload = {
        "title": "گزارش آزمایشی",
        "type": "stop",
        "priority": "normal",
        "group": 1,
        "description": "شرح",
    }
    payload.update(overrides)
    return client.post(
        "/api/v1/reports/", payload, content_type="application/json", HTTP_AUTHORIZATION=f"Token {token}"
    )


def test_create_assigns_code_and_reporter(client, owner, sales_group, auth_client):
    token = auth_client(owner)
    response = _create(client, token, group=sales_group.id)
    assert response.status_code == 201
    body = response.json()
    assert body["code"].startswith("RPT-")
    assert body["status"] == "new"
    assert body["reporter"] == owner.id


def test_member_cannot_report_in_foreign_group(client, member, support_group, auth_client):
    token = auth_client(member)
    response = _create(client, token, group=support_group.id)
    assert response.status_code == 400


def test_list_hides_foreign_group_reports(client, member, outsider, support_group, sales_group, auth_client):
    Report.objects.create(code="RPT-1", title="داخلی", group=sales_group, reporter=member)
    Report.objects.create(code="RPT-2", title="بیرونی", group=support_group, reporter=outsider)
    token = auth_client(member)
    response = client.get("/api/v1/reports/", HTTP_AUTHORIZATION=f"Token {token}")
    codes = {row["code"] for row in response.json()["results"]}
    assert codes == {"RPT-1"}


def test_status_transition_allowed(client, owner, sales_group, auth_client):
    token = auth_client(owner)
    report_id = _create(client, token, group=sales_group.id).json()["id"]
    response = client.post(
        f"/api/v1/reports/{report_id}/status/",
        {"status": "in_progress", "note": "بررسی"},
        content_type="application/json",
        HTTP_AUTHORIZATION=f"Token {token}",
    )
    assert response.status_code == 200
    body = response.json()
    assert body["status"] == "in_progress"
    assert any("در حال پیگیری" in event["action"] for event in body["timeline"])


def test_status_transition_rejected(client, owner, sales_group, auth_client):
    """new -> resolved skips the workflow and must be refused."""
    token = auth_client(owner)
    report_id = _create(client, token, group=sales_group.id).json()["id"]
    response = client.post(
        f"/api/v1/reports/{report_id}/status/",
        {"status": "resolved"},
        content_type="application/json",
        HTTP_AUTHORIZATION=f"Token {token}",
    )
    assert response.status_code == 400
    assert "مجاز نیست" in response.json()["status"]
    assert Report.objects.get(pk=report_id).status == "new"


def test_supervisor_cannot_change_status(client, supervisor, sales_group, auth_client):
    token = auth_client(supervisor)
    report = Report.objects.create(
        code="RPT-9", title="گزارش", group=sales_group, reporter=supervisor
    )
    response = client.post(
        f"/api/v1/reports/{report.id}/status/",
        {"status": "pending"},
        content_type="application/json",
        HTTP_AUTHORIZATION=f"Token {token}",
    )
    assert response.status_code == 403
    denied = AuditEntry.objects.filter(result="denied").first()
    assert denied is not None


def test_status_change_writes_audit(client, owner, sales_group, auth_client):
    token = auth_client(owner)
    report_id = _create(client, token, group=sales_group.id).json()["id"]
    client.post(
        f"/api/v1/reports/{report_id}/status/",
        {"status": "pending"},
        content_type="application/json",
        HTTP_AUTHORIZATION=f"Token {token}",
    )
    entry = AuditEntry.objects.filter(action="تغییر وضعیت گزارش").first()
    assert entry is not None
    assert entry.meta == {"from": "new", "to": "pending"}


def test_filter_by_open_status(client, owner, sales_group, auth_client):
    Report.objects.create(code="RPT-1", title="باز", group=sales_group, reporter=owner, status="new")
    Report.objects.create(
        code="RPT-2", title="بسته", group=sales_group, reporter=owner, status="resolved"
    )
    token = auth_client(owner)
    response = client.get(
        "/api/v1/reports/?status=open", HTTP_AUTHORIZATION=f"Token {token}"
    )
    codes = {row["code"] for row in response.json()["results"]}
    assert codes == {"RPT-1"}
