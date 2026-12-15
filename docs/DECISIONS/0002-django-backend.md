# ADR 0002: انتخاب Django 5.2 LTS + DRF برای بک‌اند

- وضعیت: پذیرفته‌شده
- تاریخ: ۱۴۰۵-۰۹-۲۱

## زمینه

بک‌اند باید احراز هویت، کنترل دسترسی چندگروهی، گزارش، آپلود فایل، موقعیت مکانی و WebSocket
را پشتیبانی کند. تیم یک نفر است و Python را متوسط می‌داند. PostGIS برای کوئری‌های مکانی
نیاز است. انتخاب نباید فقط بر اساس آشنایی با Python باشد.

## تصمیم

- Django 5.2 LTS + Django REST Framework.
- Django Channels برای WebSocket و Celery برای کارهای پس‌زمینه.
- PostgreSQL + PostGIS از فاز ۲؛ Valkey برای کش و channel layer.
- `PermissionService` مرکزی برای RBAC + Scope + Delegation.
- API با پیشوند `/api/v1/` و OpenAPI مستند می‌شود.

## گزینه‌های ردشده

- **FastAPI:** عالی برای async و OpenAPI، اما برای CRUD، permissions و اکوسیستم geo کمتر
  بسته‌های آزموده دارد.
- **NestJS:** TypeScript سرتاسری و ساختار خوب، اما GeoDjango/PostGIS و اکوسیستم Python
  را از دست می‌دهیم و boilerplate بیشتری دارد.
- **Go:** بهترین عملکرد، اما سرعت توسعه کمتر برای CRUD و اکوسیستم auth/geo ضعیف‌تر.

## پیامدها

- GeoDjango، ORM، migration، test client و permission framework کار اولیه را کم می‌کند.
- Python در throughput محدودتر از Go است؛ برای مسیر موقعیت با batch و index جبران می‌شود.
- در صورت رشد، سرویس Ingest می‌تواند به Go/FastAPI جدا شود.
