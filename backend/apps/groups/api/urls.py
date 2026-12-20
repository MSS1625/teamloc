from django.urls import include, path
from rest_framework.routers import DefaultRouter

from .views import GroupViewSet, MemberListView

router = DefaultRouter()
router.register("groups", GroupViewSet, basename="group")

app_name = "groups"

urlpatterns = [
    path("", include(router.urls)),
    path("members/", MemberListView.as_view(), name="members"),
]
