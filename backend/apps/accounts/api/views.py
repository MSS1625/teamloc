from django.contrib.auth import authenticate
from rest_framework import status
from rest_framework.authtoken.models import Token
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.throttling import AnonRateThrottle
from rest_framework.views import APIView

from apps.access.services import get_scope, role_label
from apps.accounts.api.serializers import LoginSerializer, UserSerializer
from apps.accounts.models import normalize_phone


class LoginThrottle(AnonRateThrottle):
    rate = "10/min"


class LoginView(APIView):
    permission_classes = [AllowAny]
    throttle_classes = [LoginThrottle]
    throttle_scope = "auth"

    def post(self, request):
        serializer = LoginSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        phone = normalize_phone(serializer.validated_data["phone"])
        password = serializer.validated_data["password"]
        user = authenticate(request, username=phone, password=password)
        if user is None or not user.is_active:
            return Response(
                {"detail": "شماره موبایل یا رمز عبور اشتباه است."},
                status=status.HTTP_401_UNAUTHORIZED,
            )
        token, _ = Token.objects.get_or_create(user=user)
        return Response({"token": token.key, "user": UserSerializer(user).data})


class LogoutView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        Token.objects.filter(user=request.user).delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


class MeView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        scope = get_scope(request.user)
        groups = request.user.memberships.select_related("group").order_by("group__name")
        return Response(
            {
                "user": UserSerializer(request.user).data,
                "scope": {
                    "is_global": scope.is_global,
                    "group_ids": sorted(scope.group_ids),
                    "write_group_ids": sorted(scope.write_group_ids),
                },
                "groups": [
                    {
                        "id": membership.group_id,
                        "name": membership.group.name,
                        "role": membership.get_role_display(),
                    }
                    for membership in groups
                ],
            }
        )
