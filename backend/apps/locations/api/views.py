from django.db import transaction
from django.utils import timezone
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.access.services import get_scope
from apps.audit.services import record
from apps.locations.api.serializers import (
    LatestPositionSerializer,
    LocationBatchSerializer,
)
from apps.locations.models import CurrentPosition, LocationPoint


class LocationBatchView(APIView):
    """Mobile upload endpoint.

    Idempotent on `(user, client_id)`: a retried batch never creates duplicate
    points, so the app can resend after a network drop without server state.
    """

    permission_classes = [IsAuthenticated]

    def post(self, request):
        serializer = LocationBatchSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        points = serializer.validated_data["points"]

        existing = set(
            LocationPoint.objects.filter(
                user=request.user, client_id__in=[p["client_id"] for p in points]
            ).values_list("client_id", flat=True)
        )
        fresh = [p for p in points if p["client_id"] not in existing]
        now = timezone.now()

        rows = [
            LocationPoint(
                user=request.user,
                lat=p["lat"],
                lng=p["lng"],
                accuracy=int(p["accuracy"] or 0),
                speed=p["speed"] or 0,
                battery=p["battery"],
                device=p.get("device", ""),
                recorded_at=p["recorded_at"],
                client_id=p["client_id"],
            )
            for p in fresh
        ]

        with transaction.atomic():
            LocationPoint.objects.bulk_create(rows, batch_size=200, ignore_conflicts=True)
            latest: dict[int, LocationPoint] = {}
            for row in rows:
                current = latest.get(row.user_id)
                if current is None or row.recorded_at > current.recorded_at:
                    latest[row.user_id] = row
            for user_id, point in latest.items():
                CurrentPosition.objects.update_or_create(
                    user_id=user_id,
                    defaults={
                        "lat": point.lat,
                        "lng": point.lng,
                        "accuracy": point.accuracy,
                        "speed": point.speed,
                        "battery": point.battery,
                        "status": "online",
                        "device": getattr(point, "device", ""),
                        "recorded_at": point.recorded_at,
                    },
                )

        record(
            action="دریافت موقعیت",
            actor=request.user,
            target_type="location",
            target_id=request.user.id,
            ip=request.META.get("REMOTE_ADDR"),
            meta={"accepted": len(rows), "duplicates": len(points) - len(rows)},
        )
        return Response({"accepted": len(rows), "duplicates": len(points) - len(rows)})


class LatestPositionsView(APIView):
    """Positions for the map, already filtered by the caller's scope."""

    permission_classes = [IsAuthenticated]

    def get(self, request):
        scope = get_scope(request.user)
        queryset = CurrentPosition.objects.select_related("user", "group")
        if not scope.is_global:
            if scope.is_self_only():
                queryset = queryset.filter(user_id=scope.user_id)
            else:
                queryset = queryset.filter(user__memberships__group_id__in=scope.group_ids).distinct()
        group_id = request.query_params.get("group")
        if group_id:
            queryset = queryset.filter(group_id=group_id)
        queryset = queryset.order_by("user__full_name")
        return Response(LatestPositionSerializer(queryset, many=True).data)
