from calendar import Calendar
from datetime import date, timedelta
import json

from django.contrib.auth.decorators import login_required
from django.shortcuts import get_object_or_404, redirect, render
from django.utils import timezone

from tracking.models import DailyRecord

from .utils import get_banner_message


def onboarding_view(request):
    return render(request, "home/onboarding.html")


def _parse_base_date(raw_date, fallback):
    if not raw_date:
        return fallback

    try:
        return date.fromisoformat(raw_date)
    except ValueError:
        return fallback


def _month_label(month):
    labels = {
        1: "January",
        2: "February",
        3: "March",
        4: "April",
        5: "May",
        6: "June",
        7: "July",
        8: "August",
        9: "September",
        10: "October",
        11: "November",
        12: "December",
    }
    return labels[month]


def _add_months(base_date, months):
    month_index = base_date.month - 1 + months
    year = base_date.year + month_index // 12
    month = month_index % 12 + 1
    return date(year, month, 1)


def _build_day_context(day_date, base_date, today, record_map):
    record = record_map.get(day_date)
    status = record.status_at_record if record else None
    mood = record.mood if record else None

    dot_class_map = {
        "HAPPY": "calendar__dot--pink",
        "ANXIOUS": "calendar__dot--yellow",
        "UPSET": "calendar__dot--blue",
    }

    return {
        "date": day_date,
        "day": day_date.day,
        "is_current_month": day_date.month == base_date.month,
        "is_today": day_date == today,
        "status": status,
        "mood": mood,
        "dot_class": dot_class_map.get(mood, ""),
    }


def _build_month_weeks(base_date, today, record_map):
    calendar = Calendar(firstweekday=6)
    return [
        [
            _build_day_context(day_date, base_date, today, record_map)
            for day_date in week
        ]
        for week in calendar.monthdatescalendar(base_date.year, base_date.month)
    ]


def _build_week_weeks(base_date, today, record_map):
    start_date = base_date - timedelta(days=(base_date.weekday() + 1) % 7)
    week = [
        _build_day_context(start_date + timedelta(days=index), base_date, today, record_map)
        for index in range(7)
    ]
    return [week]


def home_view(request):
    today = timezone.localdate()

    if not request.user.is_authenticated:
        view_mode = request.GET.get("view", "month")
        if view_mode not in ["week", "month"]:
            view_mode = "month"

        base_date = _parse_base_date(request.GET.get("date"), today)

        if view_mode == "week":
            prev_date = base_date - timedelta(days=7)
            next_date = base_date + timedelta(days=7)
            weeks = _build_week_weeks(base_date, today, {})
        else:
            base_date = base_date.replace(day=1)
            prev_date = _add_months(base_date, -1)
            next_date = _add_months(base_date, 1)
            weeks = _build_month_weeks(base_date, today, {})

        context = {
            "records": [],
            "events": [],
            "weeks": weeks,
            "view_mode": view_mode,
            "current_date": base_date.strftime("%Y-%m-%d"),
            "prev_date": prev_date.strftime("%Y-%m-%d"),
            "next_date": next_date.strftime("%Y-%m-%d"),
            "month_label": _month_label(base_date.month),
            "year": base_date.year,
            "banner_message": None,
            "show_banner": False,
            "is_guest": True,
        }

        return render(request, "home/calendar.html", context)

    records = DailyRecord.objects.filter(
        user=request.user
    ).order_by("record_date")

    if not records.exists():
        return render(request, "home/welcome.html", {"today": today})

    view_mode = request.GET.get("view", "month")
    if view_mode not in ["week", "month"]:
        view_mode = "month"

    base_date = _parse_base_date(request.GET.get("date"), today)

    if view_mode == "week":
        prev_date = base_date - timedelta(days=7)
        next_date = base_date + timedelta(days=7)
    else:
        base_date = base_date.replace(day=1)
        prev_date = _add_months(base_date, -1)
        next_date = _add_months(base_date, 1)

    record_map = {
        record.record_date: record
        for record in records
    }

    if view_mode == "week":
        weeks = _build_week_weeks(base_date, today, record_map)
    else:
        weeks = _build_month_weeks(base_date, today, record_map)

    events = [
        {
            "date": record.record_date.strftime("%Y-%m-%d"),
            "status": record.status_at_record,
            "mood": record.mood,
        }
        for record in records
    ]

    banner_message = get_banner_message(request.user)
    show_banner = bool(banner_message)

    context = {
        "records": records,
        "events": events,
        "weeks": weeks,
        "view_mode": view_mode,
        "current_date": base_date.strftime("%Y-%m-%d"),
        "prev_date": prev_date.strftime("%Y-%m-%d"),
        "next_date": next_date.strftime("%Y-%m-%d"),
        "month_label": _month_label(base_date.month),
        "year": base_date.year,
        "banner_message": banner_message,
        "show_banner": show_banner,
    }

    return render(request, "home/calendar.html", context)


def summary_view(request, record_date):

    record = None

    if request.user.is_authenticated:
        record = DailyRecord.objects.filter(
            user=request.user,
            record_date=record_date,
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


def go_record_view(request, record_date):

    if not request.user.is_authenticated:
        return redirect("home:login_required")

    record = DailyRecord.objects.filter(
        user=request.user,
        record_date=record_date,
    ).first()

    if record:
        return redirect(
            "home:record_detail",
            record_date=record_date,
        )

    return redirect(
        "tracking:daily_record_create",
        record_date=record_date,
    )


def graph_view(request):
    if not request.user.is_authenticated:
        return redirect("home:login_required")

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

def login_required_page(request):
    return render(request, "home/login_required.html")

def index(request):
    if request.user.is_authenticated:
        return home_view(request)
    return onboarding_view(request)