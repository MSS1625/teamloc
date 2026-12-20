from django.urls import path

from .views import AuditListView

app_name = "audit"

urlpatterns = [path("audit/", AuditListView.as_view(), name="list")]
