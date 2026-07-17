from django.urls import path

from . import views

app_name = "tracking"

urlpatterns = [
    path("", views.welcome, name="welcome"),
    path("record/<str:record_date>/", views.daily_record_create, name="daily_record_create"),
    path("record/<str:record_date>/edit/", views.daily_record_edit, name="daily_record_edit"),
]