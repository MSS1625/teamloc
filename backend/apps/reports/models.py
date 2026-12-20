"""Operational reports and their status workflow."""
from django.conf import settings
from django.db import models

STATUS_NEW = "new"
STATUS_PENDING = "pending"
STATUS_IN_PROGRESS = "in_progress"
STATUS_RESOLVED = "resolved"
STATUS_REJECTED = "rejected"
STATUS_ARCHIVED = "archived"

STATUS_CHOICES = [
    (STATUS_NEW, "جدید"),
    (STATUS_PENDING, "در انتظار بررسی"),
    (STATUS_IN_PROGRESS, "در حال پیگیری"),
    (STATUS_RESOLVED, "حل‌شده"),
    (STATUS_REJECTED, "ردشده"),
    (STATUS_ARCHIVED, "بایگانی"),
]

# The only legal moves of the workflow. Anything else is a 409 for the API.
ALLOWED_TRANSITIONS: dict[str, set[str]] = {
    STATUS_NEW: {STATUS_PENDING, STATUS_IN_PROGRESS, STATUS_REJECTED, STATUS_ARCHIVED},
    STATUS_PENDING: {STATUS_IN_PROGRESS, STATUS_REJECTED, STATUS_ARCHIVED},
    STATUS_IN_PROGRESS: {STATUS_RESOLVED, STATUS_REJECTED, STATUS_ARCHIVED},
    STATUS_RESOLVED: {STATUS_ARCHIVED},
    STATUS_REJECTED: {STATUS_ARCHIVED},
    STATUS_ARCHIVED: set(),
}

OPEN_STATUSES = (STATUS_NEW, STATUS_PENDING, STATUS_IN_PROGRESS)

TYPE_CHOICES = [
    ("boundary", "خروج از محدوده مجاز"),
    ("stop", "توقف طولانی"),
    ("attendance", "عدم حضور در محل کار"),
    ("mock", "موقعیت جعلی"),
    ("disconnect", "قطع ارتباط"),
    ("battery", "شارژ کم باتری"),
    ("other", "سایر موارد"),
]

PRIORITY_CHOICES = [
    ("low", "کم"),
    ("normal", "عادی"),
    ("high", "زیاد"),
    ("critical", "بحرانی"),
]


def next_report_code() -> str:
    """RPT-<number>, safe under concurrency via a row lock."""
    last = (
        Report.objects.select_for_update().order_by("-id").values_list("code", flat=True).first()
    )
    if not last:
        return "RPT-1000"
    try:
        number = int(last.split("-")[-1]) + 1
    except ValueError:
        number = 1000
    return f"RPT-{number}"


class Report(models.Model):
    id = models.BigAutoField(primary_key=True)
    code = models.CharField(max_length=20, unique=True, editable=False)
    title = models.CharField(max_length=160)
    type = models.CharField(max_length=20, choices=TYPE_CHOICES, default="other")
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default=STATUS_NEW, db_index=True)
    priority = models.CharField(max_length=12, choices=PRIORITY_CHOICES, default="normal")
    group = models.ForeignKey(
        "groups.Group", on_delete=models.PROTECT, related_name="reports"
    )
    reporter = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.PROTECT, related_name="reported"
    )
    assignee = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.PROTECT,
        related_name="assigned",
        null=True,
        blank=True,
    )
    lat = models.DecimalField(max_digits=9, decimal_places=6, null=True, blank=True)
    lng = models.DecimalField(max_digits=9, decimal_places=6, null=True, blank=True)
    description = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True, db_index=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "reports_report"
        ordering = ["-created_at"]
        indexes = [
            models.Index(fields=["status", "created_at"]),
            models.Index(fields=["group", "status"]),
        ]
        verbose_name = "گزارش"
        verbose_name_plural = "گزارش‌ها"

    def __str__(self) -> str:
        return f"{self.code} · {self.title}"

    def transition_to(self, status: str, actor, note: str = "") -> None:
        if status not in ALLOWED_TRANSITIONS.get(self.status, set()):
            raise ValueError(f"invalid transition from {self.status} to {status}")
        self.status = status
        self.save(update_fields=["status", "updated_at"])
        ReportEvent.objects.create(
            report=self, actor=actor, action=f"تغییر وضعیت به «{dict(STATUS_CHOICES).get(status, status)}»", note=note
        )


class ReportEvent(models.Model):
    id = models.BigAutoField(primary_key=True)
    report = models.ForeignKey(Report, on_delete=models.CASCADE, related_name="timeline")
    actor = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, blank=True
    )
    action = models.CharField(max_length=200)
    note = models.CharField(max_length=400, blank=True)
    at = models.DateTimeField(auto_now_add=True, db_index=True)

    class Meta:
        db_table = "reports_event"
        ordering = ["at"]
        verbose_name = "رویداد گزارش"
        verbose_name_plural = "رویدادهای گزارش"

    def __str__(self) -> str:
        return f"{self.report_id}: {self.action}"
