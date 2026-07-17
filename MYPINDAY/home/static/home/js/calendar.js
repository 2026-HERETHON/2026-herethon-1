document.addEventListener("DOMContentLoaded", () => {
  const calendarGrid = document.querySelector("[data-calendar-grid]");
  const dayButtons = document.querySelectorAll("[data-day]");
  const dayActions = document.querySelector("[data-day-actions]");
  const goRecordLink = document.querySelector("[data-go-record-link]");

  if (!calendarGrid || !dayButtons.length || !dayActions || !goRecordLink) {
    return;
  }

  const recordDetailUrlTemplate = dayActions.dataset.recordDetailUrlTemplate;
  const createUrlTemplate = dayActions.dataset.createUrlTemplate;

  const buildUrl = (template, date) => {
    return template.replace("DATE_PLACEHOLDER", date);
  };

  dayButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const selectedDate = button.dataset.date;
      const hasRecord = button.dataset.hasRecord === "true";

      dayButtons.forEach((dayButton) => {
        dayButton.classList.remove("calendar__day--selected");
      });

      button.classList.add("calendar__day--selected");

      calendarGrid.classList.add("calendar__grid--shrunk");

      if (hasRecord) {
        goRecordLink.href = buildUrl(recordDetailUrlTemplate, selectedDate);
      } else {
        goRecordLink.href = buildUrl(createUrlTemplate, selectedDate);
      }

      dayActions.hidden = false;
    });
  });
});