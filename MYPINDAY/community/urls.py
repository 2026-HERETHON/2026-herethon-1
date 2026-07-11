from django.urls import path

from . import views

app_name = 'community'

urlpatterns = [
    path('', views.pin_list, name='pin_list'),
    path('my-timeline/', views.my_timeline, name='my_timeline'),
    path('pins/new/', views.pin_create, name='pin_create'),
    path('pins/<int:pin_id>/', views.pin_detail, name='pin_detail'),
    path('pins/<int:pin_id>/edit/', views.pin_update, name='pin_update'),
    path('pins/<int:pin_id>/delete/', views.pin_delete, name='pin_delete'),
    path('pins/<int:pin_id>/like/', views.pin_like_toggle, name='pin_like_toggle'),
    path('pins/<int:pin_id>/scrap/', views.pin_scrap_toggle, name='pin_scrap_toggle'),
]