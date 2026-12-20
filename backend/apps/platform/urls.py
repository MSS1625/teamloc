from django.urls import path

from . import views

app_name = "platform"

urlpatterns = [
    path("health/", views.health, name="health"),
    path("dashboard/", views.DashboardView.as_view(), name="dashboard"),
]
