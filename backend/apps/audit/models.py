"""Append-only audit trail.

Rows are never updated or deleted from application code; the API exposes them
read-only. `meta` keeps the small JSON payload of the action (for example the
previous and next status) without adding a column per event type.
"""
from django.conf import settings
from django.db import models


class AuditEntry(models.Model):
    id = models.BigAutoField(primary_key=True)
    at = models.DateTimeField(auto_now_add=True, db_index=True)
    actor = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, blank=True
    )
    action = models.CharField(max_length=120, db_index=True)
    target_type = models.CharField(max_length=60, blank=True)
    target_id = models.CharField(max_length=60, blank=True)
    target_label = models.CharField(max_length=160, blank=True)
    ip = models.GenericIPAddressField(null=True, blank=True)
    result = models.CharField(max_length=12, default="success")
    meta = models.JSONField(default=dict, blank=True)

    class Meta:
        db_table = "audit_entry"
        ordering = ["-at"]
        indexes = [models.Index(fields=["target_type", "target_id"])]
        verbose_name = "ردپای ممیزی"
        verbose_name_plural = "ردپای ممیزی"

    def __str__(self) -> str:
        return f"{self.at:%Y-%m-%d %H:%M} {self.action} → {self.result}"
