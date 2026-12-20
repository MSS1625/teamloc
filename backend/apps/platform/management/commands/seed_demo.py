"""Load the same demo data the web prototype shows.

Usage:
    python manage.py seed_demo            # only when the tables are empty
    python manage.py seed_demo --reset    # wipe and reload
"""
from datetime import timedelta
from decimal import Decimal

from django.core.management.base import BaseCommand
from django.utils import timezone

from apps.accounts.models import User
from apps.audit.models import AuditEntry
from apps.groups.models import Group, Membership
from apps.locations.models import CurrentPosition, LocationPoint
from apps.reports.models import Report, ReportEvent

PASSWORD = "demo1234"

GROUPS = [
    {
        "name": "فروش منطقه ۱",
        "short": "فروش ۱",
        "color": "#2563eb",
        "zone": (35.7552, 51.3718, 900),
        "description": "بازدید حضوری از مشتریان فروش و وضعیت چرخه.",
    },
    {
        "name": "پشتیبانی فنی",
        "short": "پشتیبانی",
        "color": "#0891b2",
        "zone": (35.7988, 51.4291, 1100),
        "description": "اعزام تکنسین به محل مشتری و پیگیری تیکت‌ها.",
    },
    {
        "name": "بازاریابی",
        "short": "بازاریابی",
        "color": "#7c3aed",
        "zone": (35.7219, 51.3962, 1300),
        "description": "کمپین محلی و نظارت بر میدان‌های تبلیغاتی.",
    },
    {
        "name": "لجستیک و ارسال",
        "short": "لجستیک",
        "color": "#d97706",
        "zone": (35.6761, 51.4198, 1500),
        "description": "تحویل مرسولات به مشتریان و مدیریت وسیله نقلیه.",
    },
    {
        "name": "نگهداری و بازرسی",
        "short": "نگهداری",
        "color": "#0d9488",
        "zone": (35.7021, 51.4882, 1800),
        "description": "بازرسی تجهیزات شهری و ثبت وضعیت دارایی‌ها.",
    },
]

# (name, phone, group index, role, status, battery, accuracy, speed, lat, lng, minutes ago)
MEMBERS = [
    ("امیرحسین رضایی", "09121234567", 0, "group_admin", "online", 78, 6, 0, 35.7552, 51.3718, 1),
    ("سارا محمدی", "09134567890", 1, "group_admin", "online", 64, 8, 22, 35.7988, 51.4291, 2),
    ("فاطمه حسینی", "09198765432", 2, "group_admin", "idle", 41, 14, 0, 35.7219, 51.3962, 18),
    ("کامران جعفری", "09125556677", 3, "group_admin", "online", 87, 9, 31, 35.6761, 51.4198, 1),
    ("پویا صادقی", "09357778899", 4, "group_admin", "online", 55, 11, 14, 35.7021, 51.4882, 3),
    ("لیلا شریفی", "09101223344", 0, "supervisor", "online", 92, 5, 0, 35.7548, 51.3725, 4),
    ("محمدرضا کریمی", "09129998877", 0, "member", "online", 33, 7, 18, 35.7601, 51.4088, 2),
    ("علی احمدی", "09136665544", 0, "member", "online", 71, 12, 0, 35.7483, 51.4021, 3),
    ("نگار موسوی", "09193332211", 1, "member", "online", 48, 6, 26, 35.8042, 51.4365, 1),
    ("حسین عباسی", "09124443322", 1, "member", "offline", 12, 0, 0, 35.7998, 51.4312, 190),
    ("مینا رحیمی", "09356667788", 3, "member", "online", 66, 10, 38, 35.6699, 51.4273, 2),
    ("رضا قاسمی", "09127776655", 3, "member", "idle", 29, 18, 0, 35.6812, 51.4155, 52),
    ("زهرا نادری", "09191122334", 4, "member", "online", 84, 9, 12, 35.6957, 51.4941, 5),
    ("الهام یوسفی", "09131223445", 2, "member", "offline", 0, 0, 0, 35.7188, 51.3899, 420),
    ("نیما کاظمی", "09121234568", 4, "member", "online", 57, 8, 20, 35.6988, 51.4801, 2),
]

# (title, type, priority, group index, status, reporter index, assignee index, minutes ago)
REPORTS = [
    ("عدم حضور در محل کار - نوبت صبحگاهی", "attendance", "high", 0, "new", 6, 0, 12),
    ("شناسایی موقعیت جعلی (Mock Location)", "mock", "critical", 2, "new", 2, 2, 28),
    ("خروج از محدوده مجاز - خیابان ولیعصر", "boundary", "high", 1, "pending", 8, 1, 45),
    ("قطع ارتباط دستگاه بیش از ۳ ساعت", "disconnect", "high", 1, "in_progress", 9, 1, 80),
    ("خروج از محدوده مجاز - منطقه ۵", "boundary", "normal", 0, "new", 6, 0, 110),
    ("توقف طولانی در محل غیرکاری", "stop", "normal", 3, "new", 10, 3, 140),
    ("شارژ کم باتری - نیاز به شارژر همراه", "battery", "low", 4, "resolved", 12, 4, 180),
    ("عدم حضور در محل کار - توقف مجاز", "attendance", "normal", 0, "resolved", 6, 0, 260),
    ("قطع ارتباط دستگاه - پشتیبانی", "disconnect", "normal", 1, "rejected", 8, 1, 320),
    ("خروج از محدوده مجاز - بررسی دوربین", "boundary", "low", 2, "resolved", 2, 2, 400),
    ("عدم حضور در محل کار - نوبت عصر", "attendance", "high", 0, "archived", 6, 0, 1500),
    ("توقف طولانی در پارکینگ", "stop", "low", 3, "archived", 10, 3, 1700),
    ("سایر موارد - درخواست پشتیبانی", "other", "low", 1, "archived", 8, 1, 2000),
]


class Command(BaseCommand):
    help = "بارگذاری داده نمونه برای نمایش"

    def add_arguments(self, parser):
        parser.add_argument("--reset", action="store_true", help="حذف داده فعلی و ساخت دوباره")

    def handle(self, *args, **options):
        if options["reset"]:
            for model in (ReportEvent, Report, LocationPoint, CurrentPosition, Membership, Group, AuditEntry, User):
                model.objects.all().delete()
            self.stdout.write("داده قبلی حذف شد.")

        if User.objects.exists() and not options["reset"]:
            self.stdout.write(self.style.WARNING("داده از قبل وجود دارد؛ از --reset استفاده کنید."))
            return

        now = timezone.now()

        groups: list[Group] = []
        for spec in GROUPS:
            lat, lng, radius = spec["zone"]
            groups.append(
                Group.objects.create(
                    name=spec["name"],
                    short=spec["short"],
                    color=spec["color"],
                    description=spec["description"],
                    zone_lat=Decimal(str(lat)),
                    zone_lng=Decimal(str(lng)),
                    zone_radius=radius,
                )
            )

        users: list[User] = []
        for index, row in enumerate(MEMBERS):
            name, phone, group_index, role, status, battery, accuracy, speed, lat, lng, minutes = row
            user = User.objects.create_user(
                phone=phone,
                password=PASSWORD,
                full_name=name,
                is_superuser=index == 0,
            )
            Membership.objects.create(user=user, group=groups[group_index], role=role)
            users.append(user)

            recorded_at = now - timedelta(minutes=minutes)
            LocationPoint.objects.create(
                user=user,
                group=groups[group_index],
                lat=Decimal(str(lat)),
                lng=Decimal(str(lng)),
                accuracy=accuracy,
                speed=speed,
                battery=battery,
                status=status,
                recorded_at=recorded_at,
                client_id=f"seed-{index}",
            )
            CurrentPosition.objects.create(
                user=user,
                group=groups[group_index],
                lat=Decimal(str(lat)),
                lng=Decimal(str(lng)),
                accuracy=accuracy,
                speed=speed,
                battery=battery,
                status=status,
                recorded_at=recorded_at,
            )

        for index, row in enumerate(REPORTS):
            title, report_type, priority, group_index, status, reporter_index, assignee_index, minutes = row
            created = now - timedelta(minutes=minutes)
            report = Report.objects.create(
                code=f"RPT-{1404 + index}",
                title=title,
                type=report_type,
                status=status,
                priority=priority,
                group=groups[group_index],
                reporter=users[reporter_index],
                assignee=users[assignee_index],
                lat=groups[group_index].zone_lat,
                lng=groups[group_index].zone_lng,
                description=f"{title}. این گزارش در بازه بازدید میدانی ثبت شده و نیازمند بررسی است.",
                created_at=created,
                updated_at=created,
            )
            ReportEvent.objects.create(
                report=report,
                actor=users[reporter_index],
                action="ثبت گزارش",
                note="ثبت خودکار از سمت اپلیکیشن",
            )
            if status != "new":
                ReportEvent.objects.create(
                    report=report,
                    actor=users[assignee_index],
                    action=f"تغییر وضعیت به «{dict(Report._meta.get_field('status').choices)[status]}»",
                )
            AuditEntry.objects.create(
                at=created,
                actor=users[reporter_index],
                action="ثبت گزارش",
                target_type="report",
                target_id=str(report.id),
                target_label=report.code,
                ip="5.112.34.21",
            )

        self.stdout.write(
            self.style.SUCCESS(
                f"{len(users)} کاربر، {len(groups)} گروه، {len(REPORTS)} گزارش ساخته شد. "
                f"ورود: 09121234567 / {PASSWORD}"
            )
        )
