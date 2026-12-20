from rest_framework import serializers

from apps.access.services import get_scope
from apps.reports.models import Report, ReportEvent, STATUS_CHOICES


class ReportEventSerializer(serializers.ModelSerializer):
    actor_name = serializers.CharField(source="actor.full_name", read_only=True, default="سیستم")

    class Meta:
        model = ReportEvent
        fields = ["id", "at", "actor", "actor_name", "action", "note"]


class ReportSerializer(serializers.ModelSerializer):
    group_name = serializers.CharField(source="group.name", read_only=True)
    group_color = serializers.CharField(source="group.color", read_only=True)
    reporter_name = serializers.CharField(source="reporter.full_name", read_only=True)
    assignee_name = serializers.CharField(source="assignee.full_name", read_only=True, default="")

    class Meta:
        model = Report
        fields = [
            "id",
            "code",
            "title",
            "type",
            "status",
            "priority",
            "group",
            "group_name",
            "group_color",
            "reporter",
            "reporter_name",
            "assignee",
            "assignee_name",
            "lat",
            "lng",
            "description",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["id", "code", "created_at", "updated_at", "reporter"]


class ReportDetailSerializer(ReportSerializer):
    timeline = ReportEventSerializer(many=True, read_only=True)

    class Meta(ReportSerializer.Meta):
        fields = ReportSerializer.Meta.fields + ["timeline"]


class ReportWriteSerializer(serializers.ModelSerializer):
    class Meta:
        model = Report
        fields = [
            "title",
            "type",
            "priority",
            "group",
            "assignee",
            "lat",
            "lng",
            "description",
        ]

    def validate_group(self, value):
        scope = get_scope(self.context["request"].user)
        if not (scope.can_read_group(value.id) or scope.belongs_to(value.id)):
            raise serializers.ValidationError("اجازه ثبت گزارش در این گروه را ندارید.")
        return value


class StatusChangeSerializer(serializers.Serializer):
    status = serializers.ChoiceField(choices=[choice[0] for choice in STATUS_CHOICES])
    note = serializers.CharField(max_length=400, required=False, allow_blank=True, default="")
