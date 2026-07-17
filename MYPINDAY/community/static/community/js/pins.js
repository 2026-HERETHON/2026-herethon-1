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

    function fillBubbleContent(marker) {
      var textEl = bubble.querySelector('[data-bubble-text]');
      if (textEl) {
        textEl.textContent = marker.dataset.content || '';
      }

      var likesEl = bubble.querySelector('[data-bubble-likes]');
      if (likesEl) {
        likesEl.textContent = marker.dataset.likes || '0';
      }

      var scrapsEl = bubble.querySelector('[data-bubble-scraps]');
      if (scrapsEl) {
        scrapsEl.textContent = marker.dataset.scraps || '0';
      }

      var pinId = marker.dataset.pinId;

      // 수정은 다른 페이지로 이동하지 않고 말풍선 안에서 바로 처리 (인라인 편집)
      var editForm = bubble.querySelector('[data-bubble-edit-form]');
      var editTextarea = bubble.querySelector('[data-bubble-edit-textarea]');
      var editCategoryInput = bubble.querySelector('[data-bubble-edit-category]');
      var actionsGroup = bubble.querySelector('[data-bubble-actions]');

      if (editForm && bubble.dataset.editUrlTemplate && pinId) {
        editForm.action = bubble.dataset.editUrlTemplate.replace('/0/', '/' + pinId + '/');
      }
      if (editTextarea) {
        editTextarea.value = marker.dataset.content || '';
      }
      if (editCategoryInput) {
        editCategoryInput.value = marker.dataset.categoryId || '';
      }
      // 다른 핀을 눌렀을 수도 있으니, 열 때마다 보기 모드로 초기화
      if (editForm) {
        editForm.hidden = true;
      }
      if (actionsGroup) {
        actionsGroup.hidden = false;
      }
      if (textEl) {
        textEl.hidden = false;
      }

      var deleteForm = bubble.querySelector('[data-bubble-delete-form]');
      if (deleteForm && bubble.dataset.deleteUrlTemplate && pinId) {
        deleteForm.action = bubble.dataset.deleteUrlTemplate.replace('/0/', '/' + pinId + '/');
      }

      var liked = marker.dataset.liked === 'true';
      var likeLink = bubble.querySelector('[data-bubble-like]');
      if (likeLink && bubble.dataset.likeUrlTemplate && pinId) {
        likeLink.href = bubble.dataset.likeUrlTemplate.replace('/0/', '/' + pinId + '/');
        likeLink.classList.toggle('pins__bubble-stat--active', liked);
      }
      var likeIcon = bubble.querySelector('[data-bubble-like-icon]');
      if (likeIcon) {
        likeIcon.src = liked ? bubble.dataset.heartFilled : bubble.dataset.heartOutline;
      }

      var scraped = marker.dataset.scraped === 'true';
      var scrapLink = bubble.querySelector('[data-bubble-scrap]');
      if (scrapLink && bubble.dataset.scrapUrlTemplate && pinId) {
        scrapLink.href = bubble.dataset.scrapUrlTemplate.replace('/0/', '/' + pinId + '/');
        scrapLink.classList.toggle('pins__bubble-stat--active', scraped);
      }
      var scrapIcon = bubble.querySelector('[data-bubble-scrap-icon]');
      if (scrapIcon) {
        scrapIcon.src = scraped ? bubble.dataset.bookmarkFilled : bubble.dataset.bookmarkOutline;
      }
    }

    function openBubble(marker) {
      fillBubbleContent(marker);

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

    var bubbleEditBtn = bubble.querySelector('[data-bubble-edit-btn]');
    var bubbleEditCancelBtn = bubble.querySelector('[data-bubble-edit-cancel]');
    var bubbleEditForm = bubble.querySelector('[data-bubble-edit-form]');
    var bubbleActionsGroup = bubble.querySelector('[data-bubble-actions]');
    var bubbleTextEl = bubble.querySelector('[data-bubble-text]');

    if (bubbleEditBtn && bubbleEditForm) {
      bubbleEditBtn.addEventListener('click', function (event) {
        event.stopPropagation();
        bubbleEditForm.hidden = false;
        if (bubbleActionsGroup) {
          bubbleActionsGroup.hidden = true;
        }
        if (bubbleTextEl) {
          bubbleTextEl.hidden = true;
        }
        var textarea = bubble.querySelector('[data-bubble-edit-textarea]');
        if (textarea) {
          textarea.focus();
        }
      });
    }

    if (bubbleEditCancelBtn && bubbleEditForm) {
      bubbleEditCancelBtn.addEventListener('click', function (event) {
        event.stopPropagation();
        bubbleEditForm.hidden = true;
        if (bubbleActionsGroup) {
          bubbleActionsGroup.hidden = false;
        }
        if (bubbleTextEl) {
          bubbleTextEl.hidden = false;
        }
      });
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
  var positionInput = document.querySelector('[data-position-input]');

  if (frame && timeline && addPin && pinInput) {
    // views.py의 TIMELINE_START_PERCENT / TIMELINE_WIDTH_PERCENT와 반드시 같은 값으로 맞춰야 함
    var TIMELINE_START_PERCENT = 17.13;
    var TIMELINE_WIDTH_PERCENT = 65.39;

    var addPinBtn = addPin.querySelector('[data-add-pin-btn]');

    // ---------- 확대/축소 + 구간 이동: 핀이 많아지면 겹쳐 보이니, 타임라인의 일부 구간만 확대해서 보여줌 ----------
    var zoomInBtn = document.querySelector('[data-zoom-in]');
    var zoomOutBtn = document.querySelector('[data-zoom-out]');
    var panPrevBtn = document.querySelector('[data-pan-prev]');
    var panNextBtn = document.querySelector('[data-pan-next]');
    var panGroup = document.querySelector('[data-pan-group]');
    var zoomMarkers = Array.prototype.slice.call(document.querySelectorAll('[data-marker][data-position]'));
    var ZOOM_STEP = 1.5;
    var PAN_STEP_RATIO = 0.75; // 구간 이동 시 겹치는 부분이 남도록 창 너비의 75%만큼 이동
    var MIN_ZOOM = 1;
    var MAX_ZOOM = 4;
    var zoomLevel = MIN_ZOOM;
    var windowCenter = 0.5;

    function currentZoomWindow() {
      var width = 1 / zoomLevel;
      var start = Math.max(0, Math.min(windowCenter - width / 2, 1 - width));
      return { start: start, width: width };
    }

    function applyZoom() {
      var win = currentZoomWindow();
      // 실제 클램프된 중심으로 맞춰둬야 다음 확대/이동 계산이 어긋나지 않음
      windowCenter = win.start + win.width / 2;

      zoomMarkers.forEach(function (marker) {
        var position = parseFloat(marker.dataset.position);
        if (isNaN(position)) {
          return;
        }
        if (position < win.start || position > win.start + win.width) {
          marker.style.display = 'none';
        } else {
          marker.style.display = '';
          var visibleRatio = (position - win.start) / win.width;
          marker.style.left = (TIMELINE_START_PERCENT + visibleRatio * TIMELINE_WIDTH_PERCENT) + '%';
        }
      });

      if (zoomInBtn) {
        zoomInBtn.disabled = zoomLevel >= MAX_ZOOM;
      }
      if (zoomOutBtn) {
        zoomOutBtn.disabled = zoomLevel <= MIN_ZOOM;
      }
      if (panGroup) {
        panGroup.hidden = zoomLevel <= MIN_ZOOM;
      }
      if (panPrevBtn) {
        panPrevBtn.disabled = win.start <= 0;
      }
      if (panNextBtn) {
        panNextBtn.disabled = win.start + win.width >= 1;
      }
      if (bubble) {
        bubble.hidden = true;
      }
    }

    if (zoomInBtn) {
      zoomInBtn.addEventListener('click', function () {
        zoomLevel = Math.min(zoomLevel * ZOOM_STEP, MAX_ZOOM);
        applyZoom();
      });
    }

    if (zoomOutBtn) {
      zoomOutBtn.addEventListener('click', function () {
        zoomLevel = Math.max(zoomLevel / ZOOM_STEP, MIN_ZOOM);
        applyZoom();
      });
    }

    if (panPrevBtn) {
      panPrevBtn.addEventListener('click', function () {
        var width = 1 / zoomLevel;
        windowCenter -= width * PAN_STEP_RATIO;
        applyZoom();
      });
    }

    if (panNextBtn) {
      panNextBtn.addEventListener('click', function () {
        var width = 1 / zoomLevel;
        windowCenter += width * PAN_STEP_RATIO;
        applyZoom();
      });
    }

    applyZoom();

    function closeAddPin() {
      addPin.hidden = true;
    }

    timeline.addEventListener('click', function (event) {
      event.stopPropagation();

      var frameRect = frame.getBoundingClientRect();
      var clickPercent = (event.clientX - frameRect.left) / frameRect.width * 100;

      if (positionInput) {
        var visibleRatio = (clickPercent - TIMELINE_START_PERCENT) / TIMELINE_WIDTH_PERCENT;
        visibleRatio = Math.max(0, Math.min(1, visibleRatio));
        var win = currentZoomWindow();
        var realRatio = win.start + visibleRatio * win.width;
        positionInput.value = realRatio.toFixed(4);
      }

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
