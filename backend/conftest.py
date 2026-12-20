import pytest

from apps.accounts.models import User
from apps.groups.models import Group, Membership


@pytest.fixture
def owner(db) -> User:
    return User.objects.create_user(
        phone="09120000001", password="demo1234", full_name="مدیر کل", is_superuser=True
    )


@pytest.fixture
def sales_group(db) -> Group:
    return Group.objects.create(name="فروش منطقه ۱", short="فروش", color="#2563eb")


@pytest.fixture
def support_group(db) -> Group:
    return Group.objects.create(name="پشتیبانی فنی", short="پشتیبانی", color="#0891b2")


def _member(phone, name, group, role) -> User:
    user = User.objects.create_user(phone=phone, password="demo1234", full_name=name)
    Membership.objects.create(user=user, group=group, role=role)
    return user


@pytest.fixture
def group_admin(db, sales_group) -> User:
    return _member("09120000002", "مدیر گروه", sales_group, "group_admin")


@pytest.fixture
def supervisor(db, sales_group) -> User:
    return _member("09120000003", "ناظر", sales_group, "supervisor")


@pytest.fixture
def member(db, sales_group) -> User:
    return _member("09120000004", "عضو تیم", sales_group, "member")


@pytest.fixture
def outsider(db, support_group) -> User:
    return _member("09120000005", "عضو گروه دیگر", support_group, "member")


@pytest.fixture
def auth_client(client):
    def _login(user):
        response = client.post(
            "/api/v1/auth/login/",
            {"phone": user.phone, "password": "demo1234"},
            content_type="application/json",
        )
        assert response.status_code == 200, response.content
        token = response.json()["token"]
        return token

    return _login


@pytest.fixture(autouse=True)
def _clear_cache():
    """Throttle counters live in the cache; reset them so tests stay independent."""
    from django.core.cache import cache

    cache.clear()
    yield
    cache.clear()
