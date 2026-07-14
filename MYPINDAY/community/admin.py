
from django.contrib import admin

from .models import Category, Pin, PinLike, PinScrap


@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    list_display = ['category_id', 'category_name']


@admin.register(Pin)
class PinAdmin(admin.ModelAdmin):
    list_display = ['pin_id', 'user', 'category', 'created_at']
    list_filter = ['category', 'created_at']
    search_fields = ['content']


@admin.register(PinLike)
class PinLikeAdmin(admin.ModelAdmin):
    list_display = ['pin_like_id', 'pin', 'user', 'created_at']


@admin.register(PinScrap)
class PinScrapAdmin(admin.ModelAdmin):
    list_display = ['pin_scrap_id', 'pin', 'user', 'created_at']