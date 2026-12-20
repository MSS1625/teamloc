from django.urls import path

from .views import LatestPositionsView, LocationBatchView

app_name = "locations"

urlpatterns = [
    path("locations/batch/", LocationBatchView.as_view(), name="batch"),
    path("locations/latest/", LatestPositionsView.as_view(), name="latest"),
]
