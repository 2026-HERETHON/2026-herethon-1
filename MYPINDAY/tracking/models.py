from django.conf import settings
from django.db import models

# 공통 선택지 정의
YES_NO_CHOICES = [
    ("Y", "예"),
    ("N", "아니오"),
]

FREQUENCY_CHOICES = [
    ("NONE", "없음"),
    ("ONCE", "1회"),
    ("TWO_THREE", "2-3회"),
    ("FOUR_FIVE", "4-5회"),
    ("OFTEN", "수시로"),
]

SCALE_CHOICES = [(i, str(i)) for i in range(1, 6)]  # 1(매우 심하다) ~ 5(없거나 거의 없다)

SLEEP_CHOICES = [
    ("DEEP", "숙면"),
    ("DISTURBED", "수면 방해"),
    ("EARLY_INSOMNIA", "초기 불면증"),
    ("INSOMNIA", "불면증"),
]

MOOD_CHOICES = [
    ("HAPPY", "좋음"),
    ("UPSET", "나쁨"),
    ("ANXIOUS", "불안/걱정"),
]

PERIOD_REGULARITY_CHOICES = [
    ("REGULAR", "규칙적"),
    ("IRREGULAR", "불규칙적"),
]

EXERCISE_INTENSITY_CHOICES = [
    ("INTENSE", "격한 운동"),
    ("LIGHT", "가벼운 운동"),
    ("NONE", "해당 없음"),
]


class DailyRecord(models.Model):
    """
    사용자의 하루 건강 데이터 기록.
    상태(START/PROGRESS/POST)별로 입력 항목이 다르기 때문에
    전용 필드는 모두 blank=True, null=True 로 두고
    forms.py의 DailyRecordForm에서 상태에 맞게 노출 필드를 제어한다.
    """

    STATUS_CHOICES = [
        ("START", "변화시작"),
        ("PROGRESS", "완경 진행중"),
        ("POST", "완경 이후"),
    ]

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="daily_records",
        verbose_name="사용자",
    )
    record_date = models.DateField(verbose_name="기록 날짜")
    # 기록 당시 사용자의 상태를 스냅샷으로 저장 (이후 사용자가 상태를 변경해도 과거 기록 형식 유지)
    status_at_record = models.CharField(
        max_length=10, choices=STATUS_CHOICES, verbose_name="기록 당시 상태"
    )

    # ---------- 공통 항목 (START / PROGRESS / POST 전부 사용) ----------
    mood = models.CharField(
        max_length=10, choices=MOOD_CHOICES, verbose_name="오늘의 마음 상태"
    )
    hot_flash_count = models.CharField(
        max_length=10,
        choices=FREQUENCY_CHOICES,
        verbose_name="열감(안면홍조) 발생횟수",
    )
    night_sweat_count = models.CharField(
        max_length=10,
        choices=FREQUENCY_CHOICES,
        verbose_name="식은땀(야간 발한) 발생으로 잠에서 깬 횟수",
    )
    vaginal_dryness_count = models.CharField(
        max_length=10,
        choices=FREQUENCY_CHOICES,
        verbose_name="질 건조증으로 인한 가려움, 작열감",
    )
    joint_muscle_pain = models.PositiveSmallIntegerField(
        choices=SCALE_CHOICES, verbose_name="관절 및 근육통 정도"
    )
    forgetfulness = models.PositiveSmallIntegerField(
        choices=SCALE_CHOICES, verbose_name="건망증/집중력 저하"
    )

    # ---------- START(변화시작) 전용 ----------
    period_regularity = models.CharField(
        max_length=10,
        choices=PERIOD_REGULARITY_CHOICES,
        blank=True,
        null=True,
        verbose_name="생리주기 변동성",
    )
    is_menstruating = models.CharField(
        max_length=1,
        choices=YES_NO_CHOICES,
        blank=True,
        null=True,
        verbose_name="현재 생리중 여부",
        help_text="예: 생리주기 입력 / 아니오: 최근 생리일 입력",
    )
    period_cycle_days = models.PositiveSmallIntegerField(
        blank=True, null=True, verbose_name="생리주기(일)"
    )
    last_period_date = models.DateField(
        blank=True, null=True, verbose_name="최근 생리일"
    )

    # ---------- START / POST 공용, PROGRESS는 미사용 ----------
    sleep_quality = models.CharField(
        max_length=20,
        choices=SLEEP_CHOICES,
        blank=True,
        null=True,
        verbose_name="수면의 질",
    )

    # ---------- POST(완경이후) 전용 ----------
    exercise_yn = models.CharField(
        max_length=1,
        choices=YES_NO_CHOICES,
        blank=True,
        null=True,
        verbose_name="운동 여부",
    )
    exercise_intensity = models.CharField(
        max_length=10,
        choices=EXERCISE_INTENSITY_CHOICES,
        blank=True,
        null=True,
        verbose_name="운동 강도",
    )

    # ---------- 선택 입력 ----------
    memo = models.TextField(
        blank=True,
        default="",
        verbose_name="오늘의 메모",
    )

    created_at = models.DateTimeField(auto_now_add=True, verbose_name="생성일시")
    updated_at = models.DateTimeField(auto_now=True, verbose_name="수정일시")

    class Meta:
        verbose_name = "데일리 기록"
        verbose_name_plural = "데일리 기록"
        ordering = ["-record_date"]
        constraints = [
            models.UniqueConstraint(
                fields=["user", "record_date"], name="unique_user_record_per_day"
            )
        ]

    def __str__(self):
        return f"{self.user.username} - {self.record_date} ({self.get_status_at_record_display()})"