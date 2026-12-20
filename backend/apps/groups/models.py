"""Groups, memberships and the working zone of each group."""
from django.conf import settings
from django.db import models

ROLE_GROUP_ADMIN = "group_admin"
ROLE_SUPERVISOR = "supervisor"
ROLE_MEMBER = "member"

ROLE_CHOICES = [
    (ROLE_GROUP_ADMIN, "مدیر گروه"),
    (ROLE_SUPERVISOR, "ناظر"),
    (ROLE_MEMBER, "عضو تیم"),
]


class Group(models.Model):
    id = models.BigAutoField(primary_key=True)
    name = models.CharField(max_length=120)
    short = models.CharField(max_length=40, blank=True, help_text="نام کوتاه برای نمایش در نقشه")
    description = models.TextField(blank=True)
    color = models.CharField(max_length=9, default="#2563eb")
    leader = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="leading_groups",
    )
    zone_lat = models.DecimalField(max_digits=9, decimal_places=6, null=True, blank=True)
    zone_lng = models.DecimalField(max_digits=9, decimal_places=6, null=True, blank=True)
    zone_radius = models.PositiveIntegerField(default=0, help_text="شعاع محدوده کاری بر حسب متر")
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "groups_group"
        ordering = ["name"]
        verbose_name = "گروه"
        verbose_name_plural = "گروه‌ها"

    def __str__(self) -> str:
        return self.name

    @property
    def members(self):
        """Users belonging to this group; `memberships` stays the source of truth."""
        from apps.accounts.models import User

        return User.objects.filter(memberships__group=self)


class Membership(models.Model):
    id = models.BigAutoField(primary_key=True)
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="memberships"
    )
    group = models.ForeignKey(Group, on_delete=models.CASCADE, related_name="memberships")
    role = models.CharField(max_length=20, choices=ROLE_CHOICES, default=ROLE_MEMBER)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "groups_membership"
        constraints = [
            models.UniqueConstraint(fields=["user", "group"], name="uniq_membership_user_group")
        ]
        indexes = [models.Index(fields=["group", "role"])]
        verbose_name = "عضویت"
        verbose_name_plural = "عضویت‌ها"

    def __str__(self) -> str:
        return f"{self.user_id} in {self.group_id} as {self.role}"
