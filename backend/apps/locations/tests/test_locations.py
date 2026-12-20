import pytest
from django.utils import timezone

from apps.locations.models import CurrentPosition, LocationPoint

pytestmark = pytest.mark.django_db

NOW = "2026-12-19T10:00:00Z"


def _batch(client, token, client_id="c-1"):
    return client.post(
        "/api/v1/locations/batch/",
        {
            "points": [
                {
                    "lat": "35.700000",
                    "lng": "51.400000",
                    "accuracy": 8,
                    "speed": 12,
                    "battery": 60,
                    "recorded_at": NOW,
                    "client_id": client_id,
                }
            ]
        },
        content_type="application/json",
        HTTP_AUTHORIZATION=f"Token {token}",
    )


def test_batch_creates_point_and_current(client, member, sales_group, auth_client):
    token = auth_client(member)
    response = _batch(client, token)
    assert response.status_code == 200
    assert response.json() == {"accepted": 1, "duplicates": 0}
    assert LocationPoint.objects.filter(user=member).count() == 1
    current = CurrentPosition.objects.get(user=member)
    assert str(current.lat) == "35.700000"
    assert current.battery == 60


def test_batch_is_idempotent(client, member, sales_group, auth_client):
    token = auth_client(member)
    _batch(client, token, "same-id")
    response = _batch(client, token, "same-id")
    assert response.json() == {"accepted": 0, "duplicates": 1}
    assert LocationPoint.objects.filter(user=member).count() == 1


def test_batch_rejects_empty_payload(client, member, auth_client):
    token = auth_client(member)
    response = client.post(
        "/api/v1/locations/batch/",
        {"points": []},
        content_type="application/json",
        HTTP_AUTHORIZATION=f"Token {token}",
    )
    assert response.status_code == 400


def test_batch_rejects_missing_coordinates(client, member, auth_client):
    token = auth_client(member)
    response = client.post(
        "/api/v1/locations/batch/",
        {"points": [{"recorded_at": NOW, "client_id": "x"}]},
        content_type="application/json",
        HTTP_AUTHORIZATION=f"Token {token}",
    )
    assert response.status_code == 400


def test_latest_is_scoped(client, owner, member, outsider, sales_group, support_group, auth_client):
    for user, group in ((member, sales_group), (outsider, support_group)):
        CurrentPosition.objects.create(
            user=user, group=group, lat="35.7", lng="51.4", battery=10, recorded_at=timezone.now()
        )
    token = auth_client(outsider)
    response = client.get("/api/v1/locations/latest/", HTTP_AUTHORIZATION=f"Token {token}")
    names = {row["name"] for row in response.json()}
    assert names == {"عضو گروه دیگر"}


def test_latest_owner_sees_all(client, owner, member, outsider, sales_group, support_group, auth_client):
    for user, group in ((member, sales_group), (outsider, support_group)):
        CurrentPosition.objects.create(
            user=user, group=group, lat="35.7", lng="51.4", battery=10, recorded_at=timezone.now()
        )
    token = auth_client(owner)
    response = client.get("/api/v1/locations/latest/", HTTP_AUTHORIZATION=f"Token {token}")
    assert len(response.json()) == 2


def test_batch_writes_audit(client, member, sales_group, auth_client):
    from apps.audit.models import AuditEntry

    token = auth_client(member)
    _batch(client, token)
    entry = AuditEntry.objects.filter(action="دریافت موقعیت").first()
    assert entry is not None
    assert entry.meta == {"accepted": 1, "duplicates": 0}
