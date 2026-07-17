from django import forms

from .models import DailyRecord

# 상태별로 사용하는 전용 필드 그룹 정의
START_ONLY_FIELDS = [
    "period_regularity",
    "is_menstruating",
    "period_cycle_days",
    "last_period_date",
]
POST_ONLY_FIELDS = ["exercise_yn", "exercise_intensity"]
SLEEP_FIELD = ["sleep_quality"]  # START, POST 에서만 사용, PROGRESS 에서는 미사용


class DailyRecordForm(forms.ModelForm):
    """
    사용자(user)의 current_status 값에 따라 노출되는 필드가 달라지는 폼.
    - START(변화시작): 공통 항목 + 생리주기 변동성 + (생리중이면 생리주기 / 아니면 최근 생리일) + 수면의 질
    - PROGRESS(완경진행중): 공통 항목만
    - POST(완경이후): 공통 항목 + 운동 여부/강도 + 수면의 질
    """

    class Meta:
        model = DailyRecord
        exclude = ["user", "record_date", "status_at_record", "created_at", "updated_at"]
        widgets = {
            "last_period_date": forms.DateInput(attrs={"type": "date"}),
            "mood": forms.RadioSelect,
            "hot_flash_count": forms.RadioSelect,
            "night_sweat_count": forms.RadioSelect,
            "vaginal_dryness_count": forms.RadioSelect,
            "joint_muscle_pain": forms.RadioSelect,
            "forgetfulness": forms.RadioSelect,
            "period_regularity": forms.RadioSelect,
            "is_menstruating": forms.RadioSelect,
            "sleep_quality": forms.RadioSelect,
            "exercise_yn": forms.RadioSelect,
            "exercise_intensity": forms.RadioSelect,
            "memo": forms.Textarea(
                attrs={
                    "rows": 4,
                    "placeholder": "오늘 느낀 점이나 메모를 자유롭게 작성해보세요. (선택)",
                }
            ),
        }

    def __init__(self, *args, user=None, **kwargs):
        super().__init__(*args, **kwargs)
        self.user = user
        status = getattr(user, "current_status", None)

        if status == "START":
            self._remove_fields(POST_ONLY_FIELDS)
            # START 상태 안에서도 생리중 여부에 따라 필수값이 갈리므로
            # period_cycle_days / last_period_date 자체는 폼에 남겨두고
            # clean()에서 선택적으로 검증한다.
            self.fields["period_cycle_days"].required = False
            self.fields["last_period_date"].required = False
            self.fields["is_menstruating"].required = True

        elif status == "PROGRESS":
            self._remove_fields(START_ONLY_FIELDS + POST_ONLY_FIELDS + SLEEP_FIELD)

        elif status == "POST":
            self._remove_fields(START_ONLY_FIELDS)

        else:
            # 상태 미선택(현재 상태가 아직 지정되지 않은 사용자) - 전용 항목 전부 제거
            self._remove_fields(START_ONLY_FIELDS + POST_ONLY_FIELDS + SLEEP_FIELD)

    def _remove_fields(self, field_names):
        for name in field_names:
            if name in self.fields:
                del self.fields[name]

    def clean(self):
        cleaned_data = super().clean()
        status = getattr(self.user, "current_status", None)

        if status == "START":
            is_menstruating = cleaned_data.get("is_menstruating")
            period_cycle_days = cleaned_data.get("period_cycle_days")
            last_period_date = cleaned_data.get("last_period_date")

            if is_menstruating == "Y" and not period_cycle_days:
                self.add_error(
                    "period_cycle_days", "생리중인 경우 생리주기를 입력해주세요."
                )
            elif is_menstruating == "N" and not last_period_date:
                self.add_error(
                    "last_period_date", "생리중이 아닌 경우 최근 생리일을 입력해주세요."
                )

        if status == "POST":
            exercise_yn = cleaned_data.get("exercise_yn")
            exercise_intensity = cleaned_data.get("exercise_intensity")
            if exercise_yn == "Y" and not exercise_intensity:
                self.add_error(
                    "exercise_intensity", "운동을 하신 경우 운동 강도를 선택해주세요."
                )

        return cleaned_data