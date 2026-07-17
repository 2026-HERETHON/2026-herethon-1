from datetime import timedelta
from django.utils import timezone
from tracking.models import DailyRecord

START_MESSAGE = (
    "최근 월경 주기에 이전과 다른 변화가 보이기 시작했어요. "
    "아직은 자연스러운 변화일 수 있으니 너무 걱정하지 마세요. "
    "지금부터 몸의 변화를 차근차근 기록하면 앞으로의 변화를 더 잘 이해할 수 있어요."
)

PROGRESS_MESSAGE = (
    "마지막 월경 기록 이후 60일이 지났습니다. "
    "월경이 없어 불안한 마음이 드셨다면 너무 걱정하지 마세요. "
    "비슷한 경험을 한 사람들의 '경험 핀'을 보며 변화에 대한 정보를 얻고 마음도 함께 나눠보세요."
)

POST_MESSAGE = (
    "어느새 마지막 월경 이후 1년이 지났습니다. "
    "긴 변화를 잘 지나오셨습니다. "
    "완경은 끝이 아니라 새로운 시작입니다. "
    "앞으로도 뼈 건강, 수면, 운동 등 나를 위한 건강 기록을 이어가 보세요."
)

def get_banner_message(user):
    today = timezone.localdate()
    records = DailyRecord.objects.filter(user=user).order_by("-record_date")

    if not records.exists():
        return None

    latest = records.first()

    if user.current_status == "POST":
        return None

    days = None
    if latest.last_period_date:
        days = (today - latest.last_period_date).days
    elif latest.record_date:
        days=(today-latest.record_date).days

    if user.current_status == "PROGRESS":
        if days is not None and days >= 60:
            return PROGRESS_MESSAGE
        return None

    if user.current_status == "START":

        if days is not None and days >= 60:
            return PROGRESS_MESSAGE

        cycles = []

        for record in records:
            if record.period_cycle_days:
                cycles.append(record.period_cycle_days)

            if len(cycles) == 2:
                break

        if len(cycles) == 2:
            if abs(cycles[0] - cycles[1]) >= 7:
                return START_MESSAGE

    return None