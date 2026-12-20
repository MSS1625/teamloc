import pytest

from apps.groups.models import Group

pytestmark = pytest.mark.django_db


def _auth(client, token):
    return client.credentials(HTTP_AUTHORIZATION=f"Token {token}")


def test_group_list_is_scoped(client, group_admin, sales_group, support_group, auth_client):
    token = auth_client(group_admin)
    response = client.get("/api/v1/groups/", HTTP_AUTHORIZATION=f"Token {token}")
    assert response.status_code == 200
    names = {row["name"] for row in response.json()["results"]}
    assert names == {"فروش منطقه ۱"}


def test_owner_sees_all_groups(client, owner, sales_group, support_group, auth_client):
    token = auth_client(owner)
    response = client.get("/api/v1/groups/", HTTP_AUTHORIZATION=f"Token {token}")
    assert response.json()["count"] == 2


def test_only_owner_creates_group(client, group_admin, auth_client):
    token = auth_client(group_admin)
    response = client.post(
        "/api/v1/groups/",
        {"name": "گروه جدید", "color": "#111111"},
        content_type="application/json",
        HTTP_AUTHORIZATION=f"Token {token}",
    )
    assert response.status_code == 403


def test_owner_creates_group(client, owner, auth_client):
    token = auth_client(owner)
    response = client.post(
        "/api/v1/groups/",
        {"name": "گروه جدید", "color": "#111111"},
        content_type="application/json",
        HTTP_AUTHORIZATION=f"Token {token}",
    )
    assert response.status_code == 201
    assert response.json()["member_count"] == 0


def test_members_endpoint_returns_position(client, owner, member, sales_group, auth_client):
    from apps.locations.models import CurrentPosition
    from django.utils import timezone

    CurrentPosition.objects.create(
        user=member, group=sales_group, lat="35.7", lng="51.4", battery=50, recorded_at=timezone.now()
    )
    token = auth_client(owner)
    response = client.get("/api/v1/members/", HTTP_AUTHORIZATION=f"Token {token}")
    assert response.status_code == 200
    row = next(item for item in response.json() if item["user_id"] == member.id)
    assert row["position"]["battery"] == 50
    assert row["role_key"] == "member"


def test_members_endpoint_is_scoped(client, outsider, sales_group, auth_client):
    token = auth_client(outsider)
    response = client.get("/api/v1/members/", HTTP_AUTHORIZATION=f"Token {token}")
    names = {row["name"] for row in response.json()}
    assert names == {"عضو گروه دیگر"}
