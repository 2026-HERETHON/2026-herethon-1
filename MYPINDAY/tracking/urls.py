from django.urls import path

from . import views

app_name = "tracking"

urlpatterns = [
    path("", views.welcome, name="welcome"),
    path("record/", views.daily_record_create, name="daily_record_create"),
]