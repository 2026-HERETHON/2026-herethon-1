from django.urls import path
from . import views

app_name = 'home' 

urlpatterns = [
    path("", views.index, name="home"),
    path("onboarding/", views.onboarding_view, name="onboarding"),
    path("calendar/", views.home_view, name="calendar"),
    path("summary/<str:record_date>/", views.summary_view, name="summary"),
    path("record/<str:record_date>/", views.record_detail_view, name="record_detail"),
    path("go-record/<str:record_date>/", views.go_record_view, name="go_record"),
    path("graph/", views.graph_view, name="graph"),
    path("login-required/", views.login_required_page, name="login_required"),
]