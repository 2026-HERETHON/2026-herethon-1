from django.contrib import admin

from .models import DailyRecord


@admin.register(DailyRecord)
class DailyRecordAdmin(admin.ModelAdmin):
    list_display = (
        "user",
        "record_date",
        "status_at_record",
        "mood",
        "created_at",
    )
    list_filter = ("status_at_record", "mood", "record_date")
    search_fields = ("user__username", "user__email")
    date_hierarchy = "record_date"