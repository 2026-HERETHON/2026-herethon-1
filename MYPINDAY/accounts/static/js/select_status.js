document.addEventListener('DOMContentLoaded', function () {
  var pins = document.querySelectorAll('[data-status-pin]');
  var card = document.querySelector('[data-status-card]');
  var cardText = document.querySelector('[data-status-text]');
  var form = document.querySelector('[data-status-form]');
  var input = document.querySelector('[data-status-input]');

  if (!pins.length || !card || !cardText || !form || !input) {
    return;
  }

  pins.forEach(function (pin) {
    pin.addEventListener('click', function () {
      pins.forEach(function (otherPin) {
        var isClicked = otherPin === pin;
        var icon = otherPin.querySelector('[data-pin-icon]');

        otherPin.dataset.active = isClicked ? 'true' : 'false';
        icon.src = isClicked ? icon.dataset.selectedSrc : icon.dataset.defaultSrc;
      });

      cardText.textContent = pin.dataset.description;
      card.hidden = false;

      input.value = pin.dataset.status;
      form.hidden = false;
    });
  });
});
