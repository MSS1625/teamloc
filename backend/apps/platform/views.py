from django.db import connection
from django.http import JsonResponse
from django.views.decorators.http import require_GET


@require_GET
def health(request):
    """Liveness/readiness endpoint.

    It deliberately returns no version, database name, or stack details.
    """
    try:
        with connection.cursor() as cursor:
            cursor.execute("SELECT 1")
    except Exception:
        return JsonResponse(
            {"status": "degraded", "database": "error"},
            status=503,
        )
    return JsonResponse({"status": "ok", "database": "ok"})
