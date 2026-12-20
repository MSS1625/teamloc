from rest_framework import serializers

from apps.groups.models import Group, Membership
from apps.locations.models import CurrentPosition


class GroupSerializer(serializers.ModelSerializer):
    member_count = serializers.SerializerMethodField()
    leader_name = serializers.CharField(source="leader.full_name", read_only=True, default="")

    class Meta:
        model = Group
        fields = [
            "id",
            "name",
            "short",
            "description",
            "color",
            "leader",
            "leader_name",
            "zone_lat",
            "zone_lng",
            "zone_radius",
            "member_count",
            "created_at",
        ]
        read_only_fields = ["id", "created_at"]

    def get_member_count(self, obj) -> int:
        # populated by the view via annotation to avoid N+1
        return getattr(obj, "member_count", None) or obj.memberships.count()


class MemberSerializer(serializers.ModelSerializer):
    group_id = serializers.IntegerField(source="group.id", read_only=True)
    group_name = serializers.CharField(source="group.name", read_only=True)
    group_color = serializers.CharField(source="group.color", read_only=True)
    role = serializers.CharField(source="get_role_display", read_only=True)
    role_key = serializers.CharField(source="role", read_only=True)
    user_id = serializers.IntegerField(source="user.id", read_only=True)
    name = serializers.CharField(source="user.full_name", read_only=True)
    phone = serializers.CharField(source="user.phone", read_only=True)
    position = serializers.SerializerMethodField()

    class Meta:
        model = Membership
        fields = [
            "user_id",
            "name",
            "phone",
            "group_id",
            "group_name",
            "group_color",
            "role",
            "role_key",
            "position",
        ]

    def get_position(self, obj):
        current = CurrentPosition.objects.filter(user_id=obj.user_id).first()
        if current is None:
            return None
        return {
            "lat": str(current.lat),
            "lng": str(current.lng),
            "accuracy": current.accuracy,
            "speed": current.speed,
            "battery": current.battery,
            "status": current.status,
            "recorded_at": current.recorded_at,
        }
