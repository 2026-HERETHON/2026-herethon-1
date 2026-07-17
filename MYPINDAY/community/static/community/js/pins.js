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
  var isAuthenticated = frame && frame.dataset.authenticated === 'true';
  var loginRequiredUrl = frame ? frame.dataset.loginRequiredUrl : '';

  if (frame && bubble) {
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
      var isOwner = marker.dataset.isOwner !== 'false';

      var editForm = bubble.querySelector('[data-bubble-edit-form]');
      var editTextarea = bubble.querySelector('[data-bubble-edit-textarea]');
      var editCategoryInput = bubble.querySelector('[data-bubble-edit-category]');
      var actionsGroup = bubble.querySelector('[data-bubble-actions]');
      var scrapGroup = bubble.querySelector('[data-bubble-scrap-group]');

      if (editForm && bubble.dataset.editUrlTemplate && pinId) {
        editForm.action = bubble.dataset.editUrlTemplate.replace('/0/', '/' + pinId + '/');
      }
      if (editTextarea) {
        editTextarea.value = marker.dataset.content || '';
      }
      if (editCategoryInput) {
        editCategoryInput.value = marker.dataset.categoryId || '';
      }

      if (editForm) {
        editForm.hidden = true;
      }
      if (actionsGroup) {
        actionsGroup.hidden = !isOwner;
      }
      if (scrapGroup) {
        scrapGroup.hidden = isOwner;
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
      if (likeLink && pinId) {
        if (isAuthenticated && bubble.dataset.likeUrlTemplate) {
          likeLink.href = bubble.dataset.likeUrlTemplate.replace('/0/', '/' + pinId + '/');
        } else {
          likeLink.href = loginRequiredUrl;
        }
        likeLink.classList.toggle('pins__bubble-stat--active', liked);
      }

      var likeIcon = bubble.querySelector('[data-bubble-like-icon]');
      if (likeIcon) {
        likeIcon.src = liked ? bubble.dataset.heartFilled : bubble.dataset.heartOutline;
      }

      var scraped = marker.dataset.scraped === 'true';
      var scrapLink = bubble.querySelector('[data-bubble-scrap]');
      if (scrapLink && pinId) {
        if (isAuthenticated && bubble.dataset.scrapUrlTemplate) {
          scrapLink.href = bubble.dataset.scrapUrlTemplate.replace('/0/', '/' + pinId + '/');
        } else {
          scrapLink.href = loginRequiredUrl;
        }
        scrapLink.classList.toggle('pins__bubble-stat--active', scraped);
      }

      var scrapIcon = bubble.querySelector('[data-bubble-scrap-icon]');
      if (scrapIcon) {
        scrapIcon.src = scraped ? bubble.dataset.bookmarkFilled : bubble.dataset.bookmarkOutline;
      }
    }

    function openBubble(marker) {
      fillBubbleContent(marker);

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
          bubbleActionsGroup.hidden = activeMarker && activeMarker.dataset.isOwner === 'false';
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
    var TIMELINE_START_PERCENT = 17.13;
    var TIMELINE_WIDTH_PERCENT = 65.39;

    var addPinBtn = addPin.querySelector('[data-add-pin-btn]');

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
        positionInput.value = visibleRatio.toFixed(4);
      }

      addPin.hidden = false;
      var addPinRect = addPin.getBoundingClientRect();
      var halfWidthPercent = (addPinRect.width / frameRect.width * 100) / 2;

      var leftPercent = Math.max(1 + halfWidthPercent, Math.min(clickPercent, 99 - halfWidthPercent));
      addPin.style.left = leftPercent + '%';
    });

    addPinBtn.addEventListener('click', function (event) {
      event.stopPropagation();

      if (!isAuthenticated) {
        window.location.href = loginRequiredUrl;
        return;
      }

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