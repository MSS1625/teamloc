import pytest

from apps.accounts.models import User

pytestmark = pytest.mark.django_db


def test_login_returns_token(client, owner):
    response = client.post(
        "/api/v1/auth/login/",
        {"phone": "09120000001", "password": "demo1234"},
        content_type="application/json",
    )
    assert response.status_code == 200
    body = response.json()
    assert body["token"]
    assert body["user"]["full_name"] == "مدیر کل"
    assert body["user"]["role"] == "مدیر کل سامانه"


def test_login_accepts_persian_digits(client, owner):
    response = client.post(
        "/api/v1/auth/login/",
        {"phone": "۰۹۱۲۰۰۰۰۰۰۱", "password": "demo1234"},
        content_type="application/json",
    )
    assert response.status_code == 200


def test_login_rejects_wrong_password(client, owner):
    response = client.post(
        "/api/v1/auth/login/",
        {"phone": "09120000001", "password": "wrong-pass"},
        content_type="application/json",
    )
    assert response.status_code == 401
    assert "اشتباه" in response.json()["detail"]


def test_login_requires_valid_shape(client):
    response = client.post(
        "/api/v1/auth/login/",
        {"phone": "123", "password": "x"},
        content_type="application/json",
    )
    assert response.status_code == 400


def test_me_requires_authentication(client):
    assert client.get("/api/v1/me/").status_code == 401


def test_me_returns_scope(client, group_admin, sales_group, auth_client):
    token = auth_client(group_admin)
    response = client.get("/api/v1/me/", HTTP_AUTHORIZATION=f"Token {token}")
    assert response.status_code == 200
    body = response.json()
    assert body["scope"]["is_global"] is False
    assert body["scope"]["write_group_ids"] == [sales_group.id]
    assert body["groups"][0]["role"] == "مدیر گروه"


def test_logout_invalidates_token(client, owner, auth_client):
    token = auth_client(owner)
    assert client.post("/api/v1/auth/logout/", HTTP_AUTHORIZATION=f"Token {token}").status_code == 204
    assert client.get("/api/v1/me/", HTTP_AUTHORIZATION=f"Token {token}").status_code == 401


def test_unknown_user_cannot_login(client, db):
    response = client.post(
        "/api/v1/auth/login/",
        {"phone": "09129999999", "password": "demo1234"},
        content_type="application/json",
    )
    assert response.status_code == 401


def test_user_manager_normalizes_phone(db):
    user = User.objects.create_user(phone="۰۹۱۲۱۲۳۴۵۶۷", password="x", full_name="الف")
    assert user.phone == "09121234567"
