document.addEventListener('DOMContentLoaded', function () {
  document.querySelectorAll('[data-dropdown]').forEach(function (wrapper) {
    var trigger = wrapper.querySelector('[data-dropdown-trigger]');
    var menu = wrapper.querySelector('[data-dropdown-menu]');
    var valueInput = wrapper.querySelector('[data-dropdown-value]');

    function closeMenu() {
      menu.hidden = true;
      trigger.setAttribute('aria-expanded', 'false');
    }

    function openMenu() {
      menu.hidden = false;
      trigger.setAttribute('aria-expanded', 'true');
    }

    trigger.addEventListener('click', function (event) {
      event.stopPropagation();
      if (menu.hidden) {
        openMenu();
      } else {
        closeMenu();
      }
    });

    menu.querySelectorAll('[data-value]').forEach(function (option) {
      option.addEventListener('click', function () {
        valueInput.value = option.dataset.value;
        trigger.textContent = option.textContent;
        menu.querySelectorAll('.pins__select-option--active').forEach(function (el) {
          el.classList.remove('pins__select-option--active');
          el.setAttribute('aria-selected', 'false');
        });
        option.classList.add('pins__select-option--active');
        option.setAttribute('aria-selected', 'true');
        closeMenu();
      });
    });

    document.addEventListener('click', function (event) {
      if (!wrapper.contains(event.target)) {
        closeMenu();
      }
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape') {
        closeMenu();
      }
    });
  });

  var frame = document.querySelector('.frame');
  var bubble = document.querySelector('[data-bubble]');

  if (frame && bubble) {
    // .pins__marker--active 의 transform: scale() 값과 반드시 같은 값으로 맞춰야 함
    var MARKER_ACTIVE_SCALE = 2.03;
    var activeMarker = null;

    function closeBubble() {
      if (activeMarker) {
        activeMarker.classList.remove('pins__marker--active');
      }
      activeMarker = null;
      bubble.hidden = true;
    }

    function openBubble(marker) {
      // 커지는 transition이 끝나기 전에 좌표를 재는 걸 피하려고, active 클래스를
      // 붙이기 전(원래 작은 크기)에 측정해서 커진 이후의 위치를 직접 계산한다.
      // (transform-origin: 50% 100%라 아래쪽 끝은 고정된 채 위로만 커짐)
      var frameRect = frame.getBoundingClientRect();
      var markerRect = marker.getBoundingClientRect();
      var scaledHeight = markerRect.height * MARKER_ACTIVE_SCALE;
      var scaledTop = markerRect.bottom - scaledHeight;

      var markerCenterPercent = ((markerRect.left + markerRect.width / 2) - frameRect.left) / frameRect.width * 100;
      var markerTopPercent = (scaledTop - frameRect.top) / frameRect.height * 100;

      bubble.hidden = false;
      var bubbleRect = bubble.getBoundingClientRect();
      var bubbleWidthPercent = bubbleRect.width / frameRect.width * 100;
      var bubbleHeightPercent = bubbleRect.height / frameRect.height * 100;
      var gapPercent = 6;

      var leftPercent = markerCenterPercent - bubbleWidthPercent / 2;
      leftPercent = Math.max(1, Math.min(leftPercent, 99 - bubbleWidthPercent));

      var topPercent = Math.max(1, markerTopPercent - gapPercent - bubbleHeightPercent);

      bubble.style.left = leftPercent + '%';
      bubble.style.top = topPercent + '%';
    }

    document.querySelectorAll('[data-marker]').forEach(function (marker) {
      marker.addEventListener('click', function (event) {
        event.stopPropagation();
        if (activeMarker === marker) {
          closeBubble();
          return;
        }
        if (activeMarker) {
          activeMarker.classList.remove('pins__marker--active');
        }
        activeMarker = marker;
        openBubble(marker);
        marker.classList.add('pins__marker--active');
      });
    });

    document.addEventListener('click', function (event) {
      if (activeMarker && !bubble.contains(event.target) && !activeMarker.contains(event.target)) {
        closeBubble();
      }
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape') {
        closeBubble();
      }
    });
  }

  var timeline = document.querySelector('[data-timeline]');
  var addPin = document.querySelector('[data-add-pin]');
  var pinInput = document.querySelector('[data-pin-input]');
  var pinSubmit = document.querySelector('[data-pin-submit]');

  if (frame && timeline && addPin && pinInput) {
    var addPinBtn = addPin.querySelector('[data-add-pin-btn]');

    function closeAddPin() {
      addPin.hidden = true;
    }

    timeline.addEventListener('click', function (event) {
      event.stopPropagation();

      var frameRect = frame.getBoundingClientRect();
      var clickPercent = (event.clientX - frameRect.left) / frameRect.width * 100;

      addPin.hidden = false;
      var addPinRect = addPin.getBoundingClientRect();
      var halfWidthPercent = (addPinRect.width / frameRect.width * 100) / 2;

      var leftPercent = Math.max(1 + halfWidthPercent, Math.min(clickPercent, 99 - halfWidthPercent));
      addPin.style.left = leftPercent + '%';
    });

    addPinBtn.addEventListener('click', function (event) {
      event.stopPropagation();
      pinInput.disabled = false;
      if (pinSubmit) {
        pinSubmit.disabled = false;
      }
      pinInput.focus();
      closeAddPin();
    });

    document.addEventListener('click', function (event) {
      if (!addPin.hidden && !addPin.contains(event.target) && event.target !== timeline) {
        closeAddPin();
      }
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape') {
        closeAddPin();
      }
    });
  }
});
