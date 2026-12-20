from django.db.models import Count
from rest_framework import status, viewsets
from rest_framework.decorators import action
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.access.services import can_manage_group, get_scope, visible_groups
from apps.audit.services import client_ip, record
from apps.groups.api.serializers import GroupSerializer, MemberSerializer
from apps.groups.models import Group, Membership


class GroupViewSet(viewsets.ModelViewSet):
    serializer_class = GroupSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return visible_groups(
            self.request.user,
            Group.objects.annotate(member_count=Count("memberships")).order_by("name"),
        )

    def perform_create(self, serializer):
        if not can_manage_group(self.request.user):
            self.permission_denied(self.request)
        instance = serializer.save()
        record(
            action="ایجاد گروه",
            actor=self.request.user,
            target_type="group",
            target_id=instance.id,
            target_label=instance.name,
            ip=client_ip(self.request),
        )

    def perform_update(self, serializer):
        if not can_manage_group(self.request.user):
            self.permission_denied(self.request)
        instance = serializer.save()
        record(
            action="ویرایش گروه",
            actor=self.request.user,
            target_type="group",
            target_id=instance.id,
            target_label=instance.name,
            ip=client_ip(self.request),
        )

    def perform_destroy(self, instance):
        if not can_manage_group(self.request.user):
            self.permission_denied(self.request)
        label = instance.name
        record(
            action="حذف گروه",
            actor=self.request.user,
            target_type="group",
            target_id=instance.id,
            target_label=label,
            ip=client_ip(self.request),
        )
        instance.delete()

    @action(detail=True, methods=["get"])
    def members(self, request, pk=None):
        group = self.get_object()
        memberships = (
            Membership.objects.filter(group=group)
            .select_related("user", "group")
            .order_by("user__full_name")
        )
        return Response(MemberSerializer(memberships, many=True).data)


class MemberListView(APIView):
    """All members the caller may see, with their latest position."""

    permission_classes = [IsAuthenticated]

    def get(self, request):
        scope = get_scope(request.user)
        queryset = (
            Membership.objects.select_related("user", "group")
            .order_by("group__name", "user__full_name")
        )
        if not scope.is_global:
            queryset = queryset.filter(group_id__in=scope.group_ids)
        group_id = request.query_params.get("group")
        if group_id:
            queryset = queryset.filter(group_id=group_id)
        return Response(MemberSerializer(queryset, many=True).data)
