"""Custom user model.

Phone number is the login identifier (the product has no username/email for
field staff). Passwords are hashed by Django's default hasher (Argon2 can be
swapped in production, see docs/SECURITY.md).
"""
from django.contrib.auth.models import AbstractBaseUser, BaseUserManager, PermissionsMixin
from django.db import models

PERSIAN_DIGITS = str.maketrans("۰۱۲۳۴۵۶۷۸۹", "0123456789")


def normalize_phone(value: str) -> str:
    """Accept Persian or Arabic digits and return a plain 11-digit string."""
    if not value:
        return ""
    digits = str(value).translate(PERSIAN_DIGITS)
    digits = "".join(ch for ch in digits if ch.isdigit())
    return digits


class UserManager(BaseUserManager):
    use_in_migrations = True

    def create_user(self, phone: str, password: str | None = None, **extra_fields):
        phone = normalize_phone(phone)
        if not phone:
            raise ValueError("شماره موبایل الزامی است")
        user = self.model(phone=phone, **extra_fields)
        user.set_password(password)
        user.save(using=self._db)
        return user

    def create_superuser(self, phone: str, password: str | None = None, **extra_fields):
        extra_fields.setdefault("is_superuser", True)
        extra_fields.setdefault("is_staff", True)
        return self.create_user(phone, password, **extra_fields)


class User(AbstractBaseUser, PermissionsMixin):
    id = models.BigAutoField(primary_key=True)
    phone = models.CharField("شماره موبایل", max_length=11, unique=True)
    full_name = models.CharField("نام و نام خانوادگی", max_length=120)
    is_active = models.BooleanField(default=True)
    is_staff = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    USERNAME_FIELD = "phone"
    REQUIRED_FIELDS = ["full_name"]

    objects = UserManager()

    class Meta:
        db_table = "accounts_user"
        verbose_name = "کاربر"
        verbose_name_plural = "کاربران"

    def __str__(self) -> str:
        return f"{self.full_name} ({self.phone})"

    @property
    def display_role(self) -> str:
        if self.is_superuser:
            return "مدیر کل سامانه"
        membership = self.memberships.order_by("group_id").first()
        if membership:
            return membership.get_role_display()
        return "عضو تیم"
