"""Location storage.

`LocationPoint` is the append-only history. On PostgreSQL it will be converted
to a monthly partitioned table with a BRIN index on `recorded_at` (ADR-0004);
the column set here is already the final one so that migration stays mechanical.

`client_id` makes uploads idempotent: the mobile app generates one id per fix
and retries safely when the network drops.
"""
from django.conf import settings
from django.db import models


class LocationPoint(models.Model):
    id = models.BigAutoField(primary_key=True)
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="location_points"
    )
    group = models.ForeignKey(
        "groups.Group", on_delete=models.CASCADE, related_name="location_points", null=True
    )
    lat = models.DecimalField(max_digits=9, decimal_places=6)
    lng = models.DecimalField(max_digits=9, decimal_places=6)
    accuracy = models.PositiveIntegerField(default=0, help_text="دقت بر حسب متر")
    speed = models.FloatField(default=0, help_text="کیلومتر بر ساعت")
    battery = models.PositiveSmallIntegerField(default=0)
    status = models.CharField(max_length=12, default="online")
    device = models.CharField(max_length=80, blank=True, default="")
    recorded_at = models.DateTimeField(db_index=True, help_text="زمان ثبت روی دستگاه")
    received_at = models.DateTimeField(auto_now_add=True)
    client_id = models.CharField(max_length=64, help_text="شناسه یکتای هر نقطه روی دستگاه")

    class Meta:
        db_table = "locations_point"
        constraints = [
            models.UniqueConstraint(fields=["user", "client_id"], name="uniq_point_user_client")
        ]
        indexes = [
            models.Index(fields=["user", "recorded_at"]),
            models.Index(fields=["group", "recorded_at"]),
        ]
        verbose_name = "نقطه موقعیت"
        verbose_name_plural = "نقاط موقعیت"

    def __str__(self) -> str:
        return f"{self.user_id} @ {self.lat},{self.lng}"


class CurrentPosition(models.Model):
    """One row per user: the latest fix, kept for the map and presence."""

    user = models.OneToOneField(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="current_position"
    )
    group = models.ForeignKey(
        "groups.Group", on_delete=models.CASCADE, related_name="current_positions", null=True
    )
    lat = models.DecimalField(max_digits=9, decimal_places=6)
    lng = models.DecimalField(max_digits=9, decimal_places=6)
    accuracy = models.PositiveIntegerField(default=0)
    speed = models.FloatField(default=0)
    battery = models.PositiveSmallIntegerField(default=0)
    status = models.CharField(max_length=12, default="online")
    device = models.CharField(max_length=80, blank=True, default="")
    recorded_at = models.DateTimeField(db_index=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "locations_current"
        verbose_name = "موقعیت جاری"
        verbose_name_plural = "موقعیت‌های جاری"

    def __str__(self) -> str:
        return f"{self.user_id} current"


def derive_status(*, last_seen, now=None, accuracy: int = 0, speed: float = 0) -> str:
    """Presence derived from the last fix, never written by the client.

    idle: no fix for more than 15 minutes; offline: no fix for more than 2 hours.
    A fix with accuracy above the configured ceiling is kept but marked
    `inaccurate` so the UI can grey it out instead of trusting it.
    """
    from django.utils import timezone

    now = now or timezone.now()
    if last_seen is None:
        return "offline"
    age = (now - last_seen).total_seconds()
    if age > 2 * 3600:
        return "offline"
    if age > 15 * 60:
        return "idle"
    if accuracy and accuracy > 100:
        return "inaccurate"
    return "online"
