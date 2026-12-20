from django.db.models import Q
from rest_framework import status, viewsets
from rest_framework.decorators import action
from rest_framework.exceptions import ValidationError
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from apps.access.services import can_change_status, get_scope, visible_reports
from apps.audit.services import client_ip, record
from apps.reports.api.serializers import (
    ReportDetailSerializer,
    ReportSerializer,
    ReportWriteSerializer,
    StatusChangeSerializer,
)
from apps.reports.models import ALLOWED_TRANSITIONS, OPEN_STATUSES, Report, next_report_code


class ReportViewSet(viewsets.ModelViewSet):
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        queryset = visible_reports(
            self.request.user,
            Report.objects.select_related("group", "reporter", "assignee"),
        )
        params = self.request.query_params
        status_filter = params.get("status")
        if status_filter and status_filter != "all":
            if status_filter == "open":
                queryset = queryset.filter(status__in=OPEN_STATUSES)
            else:
                queryset = queryset.filter(status=status_filter)
        group_id = params.get("group")
        if group_id:
            queryset = queryset.filter(group_id=group_id)
        report_type = params.get("type")
        if report_type:
            queryset = queryset.filter(type=report_type)
        query = params.get("q")
        if query:
            queryset = queryset.filter(
                Q(title__icontains=query) | Q(code__icontains=query) | Q(description__icontains=query)
            )
        return queryset

    def get_serializer_class(self):
        return ReportDetailSerializer if self.action == "retrieve" else ReportSerializer

    def create(self, request, *args, **kwargs):
        write = ReportWriteSerializer(data=request.data, context={"request": request})
        write.is_valid(raise_exception=True)
        report = Report.objects.create(
            code=next_report_code(),
            reporter=request.user,
            **write.validated_data,
        )
        Report.objects.filter(pk=report.pk).update(updated_at=report.updated_at)
        record(
            action="ثبت گزارش",
            actor=request.user,
            target_type="report",
            target_id=report.id,
            target_label=report.code,
            ip=client_ip(request),
        )
        return Response(ReportDetailSerializer(report).data, status=status.HTTP_201_CREATED)

    def update(self, request, *args, **kwargs):
        report = self.get_object()
        if not can_change_status(request.user, report):
            self.permission_denied(request)
        write = ReportWriteSerializer(report, data=request.data, partial=True, context={"request": request})
        write.is_valid(raise_exception=True)
        instance = write.save()
        record(
            action="ویرایش گزارش",
            actor=request.user,
            target_type="report",
            target_id=instance.id,
            target_label=instance.code,
            ip=client_ip(request),
        )
        return Response(ReportDetailSerializer(instance).data)

    def destroy(self, request, *args, **kwargs):
        report = self.get_object()
        if not can_change_status(request.user, report):
            self.permission_denied(request)
        record(
            action="حذف گزارش",
            actor=request.user,
            target_type="report",
            target_id=report.id,
            target_label=report.code,
            ip=client_ip(request),
        )
        report.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)

    @action(detail=True, methods=["post"])
    def status(self, request, pk=None):
        report = self.get_object()
        if not can_change_status(request.user, report):
            record(
                action="تلاش برای تغییر وضعیت گزارش",
                actor=request.user,
                target_type="report",
                target_id=report.id,
                target_label=report.code,
                ip=client_ip(request),
                result="denied",
                meta={"from": report.status, "to": request.data.get("status", "")},
            )
            self.permission_denied(request)

        serializer = StatusChangeSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        target = serializer.validated_data["status"]
        if target not in ALLOWED_TRANSITIONS.get(report.status, set()):
            raise ValidationError(
                {
                    "status": (
                        f"انتقال از «{report.get_status_display()}» به "
                        f"«{dict(Report._meta.get_field('status').choices).get(target, target)}» مجاز نیست."
                    )
                }
            )
        previous = report.status
        report.transition_to(target, actor=request.user, note=serializer.validated_data["note"])
        record(
            action="تغییر وضعیت گزارش",
            actor=request.user,
            target_type="report",
            target_id=report.id,
            target_label=report.code,
            ip=client_ip(request),
            meta={"from": previous, "to": target},
        )
        return Response(ReportDetailSerializer(report).data)
