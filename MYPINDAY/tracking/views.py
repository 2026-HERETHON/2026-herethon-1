from django.contrib import messages
from django.contrib.auth.decorators import login_required
from django.shortcuts import get_object_or_404, redirect, render
from django.utils import timezone
from datetime import datetime

from .forms import DailyRecordForm
from .models import DailyRecord


STATUS_TEMPLATE_MAP = {
    "START": "tracking/daily_record_start.html",
    "PROGRESS": "tracking/daily_record_progress.html",
    "POST": "tracking/daily_record_post.html",
}


@login_required
def welcome(request):
    return render(request, "tracking/welcome.html")


@login_required
def daily_record_create(request, record_date):
    user = request.user
    record_date = datetime.strptime(record_date, "%Y-%m-%d").date()

    if not user.current_status:
        messages.warning(request, "먼저 마이페이지에서 현재 상태를 선택해주세요.")
        return redirect("accounts:mypage")

    # 해당 날짜 기록이 있으면 수정 페이지로 이동
    existing_record = DailyRecord.objects.filter(
        user=user,
        record_date=record_date,
    ).first()

    if existing_record:
        return redirect(
            "tracking:daily_record_edit",
            record_date=record_date.strftime("%Y-%m-%d"),
        )

    if request.method == "POST":
        form = DailyRecordForm(request.POST, user=user)

        if form.is_valid():
            record = form.save(commit=False)
            record.user = user
            record.record_date = record_date
            record.status_at_record = user.current_status
            record.save()

            messages.success(request, "오늘의 건강 데이터가 저장되었습니다.")
            return redirect("home:home")

    else:
        form = DailyRecordForm(user=user)

    template_name = STATUS_TEMPLATE_MAP.get(
        user.current_status,
        "tracking/daily_record_start.html",
    )

    return render(
        request,
        template_name,
        {
            "form": form,
            "is_edit": False,
        },
    )


@login_required
def daily_record_edit(request, record_date):

    record = get_object_or_404(
        DailyRecord,
        user=request.user,
        record_date=record_date,
    )

    if request.method == "POST":

        form = DailyRecordForm(
            request.POST,
            instance=record,
            user=request.user,
        )

        if form.is_valid():
            form.save()

            messages.success(request, "기록이 수정되었습니다.")
            return redirect("home:home")

    else:

        form = DailyRecordForm(
            instance=record,
            user=request.user,
        )

    template_name = STATUS_TEMPLATE_MAP.get(
        record.status_at_record,
        "tracking/daily_record_start.html",
    )

    return render(
        request,
        template_name,
        {
            "form": form,
            "is_edit": True,
        },
    )