from django.shortcuts import render, redirect, get_object_or_404
from django.contrib.auth.decorators import login_required
from django.utils import timezone
import json
from datetime import timedelta
from .utils import get_banner_message
from tracking.models import DailyRecord


def onboarding_view(request):
    return render(request, "home/onboarding.html")


@login_required
def home_view(request):
    banner_message = get_banner_message(request.user)

    records = DailyRecord.objects.filter(
        user=request.user
    ).order_by("record_date")

    has_record = records.exists()

    if not has_record:
        return render(request, "home/welcome.html")

    events = [
        {
            "date": record.record_date.strftime("%Y-%m-%d"),
            "status": record.status_at_record,
        }
        for record in records
    ]

    context = {
        "records": records,
        "events": events,
        "events_json": json.dumps(events),
        "banner_message": banner_message,
    }

    return render(request,"home/calendar.html",context)


@login_required
def summary_view(request, record_date):

    record = DailyRecord.objects.filter(
        user=request.user,
        record_date=record_date
    ).first()

    context = {
        "record": record,
        "record_date": record_date,
    }

    return render(
        request,
        "home/summary.html",
        context,
    )

@login_required
def go_record_view(request, record_date):

    record = DailyRecord.objects.filter(
        user=request.user,
        record_date=record_date,
    ).first()

    if record:
        return redirect(
            "tracking:daily_record_edit",
            record_date=record_date,
        )

    return redirect("tracking:daily_record_create")

@login_required
def graph_view(request):

    period = request.GET.get("period", "month")
    symptom = request.GET.get("symptom", "hot_flash")

    today = timezone.localdate()

    if period == "week":
        start_date = today - timedelta(days=6)

    elif period == "month":
        start_date = today - timedelta(days=29)

    elif period == "6months":
        start_date = today - timedelta(days=182)

    elif period == "year":
        start_date = today - timedelta(days=365)

    else:
        period = "month"
        start_date = today - timedelta(days=29)

    records = DailyRecord.objects.filter(
        user=request.user,
        record_date__range=(start_date, today),
    ).order_by("record_date")

    symptom_field = {
        "hot_flash": "hot_flash_count",
        "night_sweat": "night_sweat_count",
        "dryness": "vaginal_dryness_count",
    }

    field = symptom_field.get(symptom, "hot_flash_count")

    value_map = {
        "NONE": 0,
        "ONCE": 1,
        "TWO_THREE": 2,
        "FOUR_FIVE": 3,
        "OFTEN": 4,
    }

    display_map = {
        "NONE": "없음",
        "ONCE": "1회",
        "TWO_THREE": "2-3회",
        "FOUR_FIVE": "4-5회",
        "OFTEN": "수시로",
    }

    period_display = {
        "week": "1주",
        "month": "1개월",
        "6months": "6개월",
        "year": "1년",
    }

    symptom_display = {
        "hot_flash": "열감 발생 횟수",
        "night_sweat": "잠에서 깬 횟수",
        "dryness": "가려움/작열감 횟수",
    }

    period_text = (
        f"{start_date.year}년 {start_date.month}월 {start_date.day}일 ~ "
        f"{today.year}년 {today.month}월 {today.day}일"
    )

    graph_data = []

    for record in records:

        raw_value = getattr(record, field)

        graph_data.append({
            "date": record.record_date.strftime("%Y-%m-%d"),
            "value": value_map.get(raw_value, 0),
            "label": display_map.get(raw_value, ""),
        })

    context = {

        "period": period,
        "period_name": period_display[period],
        "period_text": period_text,

        "symptom": symptom,
        "symptom_name": symptom_display[symptom],

        "start_date": start_date,
        "end_date": today,

        "graph_data": graph_data,

        "graph_json": json.dumps(graph_data),
    }

    return render(
        request,
        "home/graph.html",
        context,
    )

@login_required
def record_detail_view(request, record_date):

    record = get_object_or_404(
        DailyRecord,
        user=request.user,
        record_date=record_date,
    )

    return render(
        request,
        "home/record_detail.html",
        {
            "record": record,
            "record_date": record_date,
        },
    )