document.addEventListener('DOMContentLoaded', function () {
  var notice = document.querySelector('[data-notice]');
  var closeBtn = document.querySelector('[data-notice-close]');

  if (notice && closeBtn) {
    closeBtn.addEventListener('click', function () {
      notice.style.display = 'none';
    });
  }

  var grid = document.querySelector('[data-calendar-grid]');
  var actions = document.querySelector('[data-day-actions]');

  if (grid && actions) {
    var goRecordLink = actions.querySelector('[data-go-record-link]');
    var selectedDay = null;

    function closeDayActions() {
      if (selectedDay) {
        selectedDay.classList.remove('calendar__day--selected');
      }
      selectedDay = null;
      grid.classList.remove('calendar__grid--shrunk');
      actions.hidden = true;
    }

    function openDayActions(dayEl) {
      var dateStr = dayEl.dataset.date;
      var hasRecord = dayEl.dataset.hasRecord === 'true';
      var isToday = dayEl.dataset.isToday === 'true';

      if (goRecordLink) {
        if (hasRecord) {
          // 기록이 있는 날은 그 기록 내용을 보여줌 (수정 화면 아님)
          goRecordLink.href = actions.dataset.recordDetailUrlTemplate.replace('DATE_PLACEHOLDER', dateStr);
          goRecordLink.classList.remove('calendar__day-action-btn--disabled');
          goRecordLink.removeAttribute('aria-disabled');
        } else if (isToday) {
          // 기록이 없어도 오늘이면 오늘 기록을 새로 작성하러 감
          // (daily_record_create가 항상 "오늘" 기준이라 기록 없는 과거/미래 날짜는 갈 곳이 없음)
          goRecordLink.href = actions.dataset.createUrl;
          goRecordLink.classList.remove('calendar__day-action-btn--disabled');
          goRecordLink.removeAttribute('aria-disabled');
        } else {
          goRecordLink.removeAttribute('href');
          goRecordLink.classList.add('calendar__day-action-btn--disabled');
          goRecordLink.setAttribute('aria-disabled', 'true');
        }
      }

      grid.classList.add('calendar__grid--shrunk');
      actions.hidden = false;
      dayEl.classList.add('calendar__day--selected');
    }

    document.querySelectorAll('[data-day]').forEach(function (dayEl) {
      dayEl.addEventListener('click', function (event) {
        event.stopPropagation();

        if (selectedDay === dayEl) {
          closeDayActions();
          return;
        }
        if (selectedDay) {
          selectedDay.classList.remove('calendar__day--selected');
        }
        selectedDay = dayEl;
        openDayActions(dayEl);
      });
    });

    document.addEventListener('click', function (event) {
      if (selectedDay && !grid.contains(event.target) && !actions.contains(event.target)) {
        closeDayActions();
      }
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape') {
        closeDayActions();
      }
    });
  }
});
