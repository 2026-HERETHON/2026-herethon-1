from django.contrib import messages
from django.contrib.auth.decorators import login_required
from django.shortcuts import redirect, render
from django.utils import timezone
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
def daily_record_create(request):
    user = request.user
    today = timezone.localdate()

    if not user.current_status:
        messages.warning(request, "먼저 마이페이지에서 현재 상태를 선택해주세요.")
        return redirect("accounts:mypage")

    instance = DailyRecord.objects.filter(user=user, record_date=today).first()

    if request.method == "POST":
        form = DailyRecordForm(request.POST, instance=instance, user=user)
        if form.is_valid():
            record = form.save(commit=False)
            record.user = user
            record.record_date = today
            record.status_at_record = user.current_status
            record.save()
            messages.success(request, "오늘의 건강 데이터가 저장되었습니다.")
            return redirect("tracking:welcome")
    else:
        form = DailyRecordForm(instance=instance, user=user)

    template_name = STATUS_TEMPLATE_MAP.get(
        user.current_status, "tracking/daily_record_start.html"
    )
    return render(request, template_name, {"form": form})