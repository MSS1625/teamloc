from django.test import TestCase
from django.utils import timezone

from apps.accounts.models import User
from apps.groups.models import Group, Membership
from apps.locations.models import CurrentPosition
from apps.reports.models import Report


class HealthEndpointTests(TestCase):
    def test_health_returns_ok(self):
        response = self.client.get("/api/v1/health/")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json(), {"status": "ok", "database": "ok"})

    def test_health_rejects_post(self):
        response = self.client.post("/api/v1/health/")
        self.assertEqual(response.status_code, 405)


class DashboardTests(TestCase):
    def setUp(self):
        self.owner = User.objects.create_user(
            phone="09120000001", password="demo1234", full_name="مدیر", is_superuser=True
        )
        self.group = Group.objects.create(name="فروش", color="#2563eb")
        self.member = User.objects.create_user(phone="09120000002", password="x", full_name="عضو")
        Membership.objects.create(user=self.member, group=self.group, role="member")

    def _token(self, user):
        from rest_framework.authtoken.models import Token

        return Token.objects.create(user=user).key

    def test_dashboard_aggregates(self):
        Report.objects.create(code="RPT-1", title="باز", group=self.group, reporter=self.owner)
        Report.objects.create(
            code="RPT-2", title="بسته", group=self.group, reporter=self.owner, status="resolved"
        )
        CurrentPosition.objects.create(
            user=self.member,
            group=self.group,
            lat="35.7",
            lng="51.4",
            battery=80,
            status="online",
            recorded_at=timezone.now(),
        )
        response = self.client.get(
            "/api/v1/dashboard/", HTTP_AUTHORIZATION=f"Token {self._token(self.owner)}"
        )
        self.assertEqual(response.status_code, 200)
        body = response.json()
        self.assertEqual(body["open_reports"], 1)
        self.assertEqual(body["online_members"], 1)
        self.assertEqual(body["avg_battery"], 80)
        self.assertEqual(body["coverage"], 100)

    def test_dashboard_requires_authentication(self):
        self.assertEqual(self.client.get("/api/v1/dashboard/").status_code, 401)
