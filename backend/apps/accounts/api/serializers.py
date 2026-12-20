from rest_framework import serializers

from apps.access.services import role_label
from apps.accounts.models import User, normalize_phone


class UserSerializer(serializers.ModelSerializer):
    role = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = ["id", "phone", "full_name", "role", "is_superuser"]
        read_only_fields = ["id", "is_superuser"]

    def get_role(self, obj) -> str:
        return role_label(obj)


class LoginSerializer(serializers.Serializer):
    # Accept Persian digits and separators; validation happens after normalising.
    phone = serializers.CharField(max_length=20)
    password = serializers.CharField(max_length=128, trim_whitespace=False)

    def validate_phone(self, value: str) -> str:
        phone = normalize_phone(value)
        if len(phone) != 11:
            raise serializers.ValidationError("شماره موبایل باید ۱۱ رقم باشد")
        return phone
