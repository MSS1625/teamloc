from rest_framework import serializers, status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.access.services import can_read_audit
from apps.audit.models import AuditEntry


class AuditEntrySerializer(serializers.ModelSerializer):
    actor_name = serializers.CharField(source="actor.full_name", read_only=True, default="سیستم")

    class Meta:
        model = AuditEntry
        fields = [
            "id",
            "at",
            "actor",
            "actor_name",
            "action",
            "target_type",
            "target_id",
            "target_label",
            "ip",
            "result",
            "meta",
        ]


class AuditListView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        if not can_read_audit(request.user):
            return Response({"detail": "دسترسی به لاگ ممیزی ندارید."}, status=status.HTTP_403_FORBIDDEN)
        queryset = AuditEntry.objects.select_related("actor")
        result = request.query_params.get("result")
        if result in {"success", "denied"}:
            queryset = queryset.filter(result=result)
        query = request.query_params.get("q")
        if query:
            from django.db.models import Q

            queryset = queryset.filter(
                Q(action__icontains=query)
                | Q(target_label__icontains=query)
                | Q(actor__full_name__icontains=query)
            )
        limit = min(int(request.query_params.get("limit", 50) or 50), 200)
        return Response(AuditEntrySerializer(queryset[:limit], many=True).data)
