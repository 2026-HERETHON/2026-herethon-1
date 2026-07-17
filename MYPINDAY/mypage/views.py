from django.contrib import messages
from django.contrib.auth.decorators import login_required
from django.shortcuts import redirect, render
from django.views.decorators.http import require_http_methods


@login_required
@require_http_methods(["GET", "POST"])
def mypage_view(request):
    user = request.user

    if request.method == "POST":
        current_status = request.POST.get("current_status")
        status_values = [value for value, _ in user.STATUS_CHOICES]

        if current_status not in status_values:
            messages.error(request, "올바른 상태값을 선택해주세요.")
            return redirect("mypage:mypage")

        user.current_status = current_status
        user.save(update_fields=["current_status"])
        messages.success(request, "현재 상태가 변경되었습니다.")
        return redirect("mypage:mypage")

    return render(
        request,
        "mypage/mypage.html",
        {
            "status_choices": user.STATUS_CHOICES,
        },
    )