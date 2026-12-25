# TeamLoc — سامانه مدیریت مکان و تیم

این Repository نقطه شروع اجرای محصول است. فاز صفر (تحلیل، معماری و انتخاب فناوری) در سند
`docs/PHASE0_SUMMARY.md` آمده است. هدف فعلی، رسیدن به یک هسته قابل اجرا و تست‌شده است،
نه ساخت کامل محصول.

## وضعیت فعلی

- [x] فاز صفر: تحلیل، معماری و انتخاب فناوری
- [x] فاز ۱: ADRها و قفل تصمیم‌ها + اسکفولد بک‌اند
- [x] فاز ۲ (بخش رابط): پنل وب نمایشی با داده‌ی نمونه
- [x] فاز ۲ (بخش داده): مدل داده، API، احراز هویت و لاگ ممیزی
- [ ] فاز ۳: اپلیکیشن اندروید (Flutter)
- [x] فاز ۴: اتصال پنل به API واقعی (حالت زنده/نمایشی)

## پشته فناوری

| لایه | انتخاب | زمان‌بندی |
|---|---|---|
| موبایل | Flutter + Dart | MVP |
| پنل وب | React + TypeScript + Vite | نسخه ۱ |
| بک‌اند | Django 5.2 LTS + DRF + Channels | MVP |
| پایگاه داده | PostgreSQL + PostGIS | از فاز ۲ |
| کش/صف | Valkey | MVP |
| نقشه | MapLibre + OSM | MVP |
| تماس صوتی | LiveKit self-host | فاز ۱۰ |

## دو بخش قابل اجرا

| بخش | مسیر | اجرا | وضعیت |
|---|---|---|---|
| پنل وب | `web/` | `npm install` سپس `npm run dev` | نمایشی یا متصل به API |
| بک‌اند | `backend/` | `python manage.py runserver` | health check + تست |

برای نمایش بدون نصب Node.js، فایل `TeamLoc-Demo.html` را دابل‌کلیک کنید.
سناریوی گام‌به‌گام نمایش به کارفرما: `docs/DEMO_SCRIPT.md`.

## پیش‌نیازها

- Python 3.12+
- Node.js 18+ (فقط برای پنل وب)
- Git
- VS Code (پیشنهاد: افزونه‌های Python، Django، Ruff)
- Windows 10/11

## راه‌اندازی سریع (Windows PowerShell)

```powershell
cd teamloc
python -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r backend\requirements\dev.txt
Copy-Item .env.example .env
python backend\manage.py migrate
python backend\manage.py runserver
```

سپس در مرورگر:

```text
http://127.0.0.1:8000/api/v1/health/
```

پاسخ مورد انتظار:

```json
{"status": "ok", "database": "ok"}
```

## داده نمونه و ورود

```powershell
python backend\manage.py seed_demo
```

ورود: `09121234567` / `demo1234`. مسیرها در `docs/API.md` و schema تعاملی در
`http://127.0.0.1:8000/api/docs/`.

## تست

```powershell
cd backend
pytest
```

## ساختار پروژه

```text
teamloc/
  backend/
    manage.py
    config/          # تنظیمات و URLهای پروژه
    apps/
      platform/      # health، config، feature flag
  docs/
    DECISIONS/       # ADRها
  .github/workflows/ # CI
```

## قرارداد Git

- شاخه‌ها: `main`، `develop`، `feature/*`، `release/*`، `hotfix/*`
- Commit: Conventional Commits (مثلاً `feat(auth): add login endpoint`)
- هیچ secret، رمز یا توکن در Git قرار نمی‌گیرد.

## گام بعدی

1. این پوشه را به یک Repository جدید در GitHub وصل کنید.
2. ADRهای `docs/DECISIONS` را بخوانید.
3. فاز ۲ را شروع کنیم: مدل داده و طراحی API.
