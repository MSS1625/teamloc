"""Single entry point for writing audit rows."""
from typing import Any

from django.utils import timezone

from .models import AuditEntry


def record(
    *,
    action: str,
    actor=None,
    target_type: str = "",
    target_id: str = "",
    target_label: str = "",
    ip: str | None = None,
    result: str = "success",
    meta: dict[str, Any] | None = None,
    at=None,
) -> AuditEntry:
    return AuditEntry.objects.create(
        at=at or timezone.now(),
        actor=actor if getattr(actor, "pk", None) else None,
        action=action,
        target_type=target_type,
        target_id=str(target_id),
        target_label=target_label,
        ip=ip,
        result=result,
        meta=meta or {},
    )


def client_ip(request) -> str | None:
    forwarded = request.META.get("HTTP_X_FORWARDED_FOR")
    if forwarded:
        return forwarded.split(",")[0].strip()
    return request.META.get("REMOTE_ADDR")
