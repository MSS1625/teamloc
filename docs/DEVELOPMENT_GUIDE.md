# راهنمای توسعه

## محیط

- Windows 10/11، VS Code، Python 3.12+.
- پیشنهاد: WSL2 برای Docker و ابزارهای لینوکسی، ولی الزامی نیست.
- افزونه‌های پیشنهادی VS Code: Python، Django، Ruff، GitLens.

## نصب

```powershell
cd teamloc
python -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r backend\requirements\dev.txt
Copy-Item .env.example .env
```

## اجرا

```powershell
python backend\manage.py migrate
python backend\manage.py runserver
```

Health check:

```text
GET http://127.0.0.1:8000/api/v1/health/
```

## تست

```powershell
cd backend
pytest
```

## قواعد کد

- هر PR کوچک و یک‌هدفه.
- تست برای هر endpoint و هر قاعده دسترسی.
- هیچ secret در Git.
- Commit با Conventional Commits.
- برای هر تصمیم ساختاری، ADR بنویسید.

## ساختار اپ‌ها

```text
apps/accounts/   احراز هویت، کاربر، نشست
apps/groups/     گروه، عضویت، مدیر
apps/access/     نقش، مجوز، Scope، Delegation
apps/locations/  موقعیت، رضایت، تاریخچه
apps/reports/    گزارش، وضعیت، پیوست
apps/comms/      چت و تماس
apps/notifications/
apps/audit/
apps/platform/   health، config، feature flag
```
