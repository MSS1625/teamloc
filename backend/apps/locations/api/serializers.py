from rest_framework import serializers

from apps.locations.models import CurrentPosition


class LocationPointSerializer(serializers.Serializer):
    """One fix sent by the mobile app."""

    lat = serializers.DecimalField(max_digits=9, decimal_places=6)
    lng = serializers.DecimalField(max_digits=9, decimal_places=6)
    accuracy = serializers.FloatField(min_value=0, required=False, default=0)
    speed = serializers.FloatField(min_value=0, required=False, default=0)
    battery = serializers.IntegerField(min_value=0, max_value=100, required=False, default=0)
    device = serializers.CharField(max_length=80, required=False, allow_blank=True, default="")
    recorded_at = serializers.DateTimeField()
    client_id = serializers.CharField(max_length=64)


class LocationBatchSerializer(serializers.Serializer):
    points = LocationPointSerializer(many=True, allow_empty=False)

    def validate_points(self, value):
        if len(value) > 100:
            raise serializers.ValidationError("هر دسته حداکثر ۱۰۰ نقطه می‌تواند داشته باشد.")
        return value


class LatestPositionSerializer(serializers.ModelSerializer):
    user_id = serializers.IntegerField(source="user.id", read_only=True)
    name = serializers.CharField(source="user.full_name", read_only=True)
    group_id = serializers.IntegerField(source="group.id", read_only=True, allow_null=True)
    group_name = serializers.CharField(source="group.name", read_only=True, default="")
    group_color = serializers.CharField(source="group.color", read_only=True, default="#2563eb")

    class Meta:
        model = CurrentPosition
        fields = [
            "user_id",
            "name",
            "group_id",
            "group_name",
            "group_color",
            "lat",
            "lng",
            "accuracy",
            "speed",
            "battery",
            "status",
            "device",
            "recorded_at",
        ]
