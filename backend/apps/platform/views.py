from django.db import connection
from django.db.models import Count, Q
from django.http import JsonResponse
from django.utils import timezone
from django.views.decorators.http import require_GET
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.access.services import get_scope
from apps.audit.models import AuditEntry
from apps.locations.models import CurrentPosition
from apps.reports.models import OPEN_STATUSES, Report, STATUS_CHOICES


@require_GET
def health(request):
    """Liveness/readiness endpoint.

    It deliberately returns no version, database name, or stack details.
    """
    try:
        with connection.cursor() as cursor:
            cursor.execute("SELECT 1")
    except Exception:
        return JsonResponse(
            {"status": "degraded", "database": "error"},
            status=503,
        )
    return JsonResponse({"status": "ok", "database": "ok"})


class DashboardView(APIView):
    """Aggregates for the dashboard card row and the status donut."""

    permission_classes = [IsAuthenticated]

    def get(self, request):
        scope = get_scope(request.user)
        reports = Report.objects.all()
        if not scope.is_global:
            reports = reports.filter(group_id__in=scope.group_ids)
        counts = dict(reports.values_list("status").annotate(n=Count("id")))
        open_reports = sum(counts.get(status, 0) for status in OPEN_STATUSES)

        positions = CurrentPosition.objects.select_related("user", "group")
        if not scope.is_global:
            if scope.is_self_only():
                positions = positions.filter(user_id=scope.user_id)
            else:
                positions = positions.filter(user__memberships__group_id__in=scope.group_ids).distinct()

        recent_cutoff = timezone.now() - timezone.timedelta(minutes=15)
        with_position = positions.count()
        online = positions.filter(status="online").count()
        coverage = round(100 * online / with_position) if with_position else 0
        batteries = list(positions.values_list("battery", flat=True))
        avg_battery = round(sum(batteries) / len(batteries)) if batteries else 0

        activity = (
            AuditEntry.objects.select_related("actor")
            .order_by("-at")
            .values("at", "action", "target_label", "actor__full_name")
        )
        if not scope.is_global:
            activity = activity.filter(actor_id=scope.user_id)
        activity = list(activity[:8])

        return Response(
            {
                "online_members": online,
                "open_reports": open_reports,
                "coverage": coverage,
                "avg_battery": avg_battery,
                "status_counts": [
                    {"status": key, "label": label, "count": counts.get(key, 0)}
                    for key, label in STATUS_CHOICES
                ],
                "recent_activity": [
                    {
                        "at": item["at"],
                        "action": item["action"],
                        "target": item["target_label"],
                        "actor": item["actor__full_name"] or "سیستم",
                    }
                    for item in activity
                ],
            }
        )
