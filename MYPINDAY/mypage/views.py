from django.contrib.auth.decorators import login_required
from django.http import JsonResponse
from django.views.decorators.http import require_http_methods


@login_required
@require_http_methods(["GET", "POST"])
def mypage_view(request):
    user = request.user

    if request.method == "POST":
        current_status = request.POST.get("current_status")
        status_values = [value for value, _ in user.STATUS_CHOICES]

        if current_status not in status_values:
            return JsonResponse(
                {
                    "success": False,
                    "message": "올바른 상태값을 선택해주세요.",
                    "available_statuses": status_values,
                },
                status=400,
            )

        user.current_status = current_status
        user.save(update_fields=["current_status"])

    return JsonResponse(
        {
            "success": True,
            "user": {
                "username": user.username,
                "email": user.email,
                "current_status": user.current_status,
                "current_status_display": user.get_current_status_display(),
            },
            "status_choices": [
                {"value": value, "label": label}
                for value, label in user.STATUS_CHOICES
            ],
        }
    )
