from django.contrib.auth.decorators import login_required
from django.http import HttpResponseForbidden
from django.shortcuts import get_object_or_404, redirect, render

from .forms import PinForm
from .models import Category, Pin, PinLike, PinScrap


def _category_tab_context(category_id):
    categories = list(Category.objects.all())
    selected_category = int(category_id) if category_id else None
    return categories, selected_category


# 타임라인 점선이 차지하는 가로 구간(.pins__timeline-line의 left/width, pins.css 기준)
TIMELINE_START_PERCENT = 17.13
TIMELINE_WIDTH_PERCENT = 65.39


def _timeline_positions(pins):
    """핀 작성 시 사용자가 타임라인에서 클릭한 위치(timeline_position, 0.0~1.0)를 그대로 사용.
    카테고리별로 좋아요를 가장 많이 받은 핀 하나씩은 '인기 핀'으로 표시한다."""
    pins = list(pins)

    top_pin_by_category = {}
    for pin in pins:
        current_top = top_pin_by_category.get(pin.category_id)
        if current_top is None or pin.like_count > current_top.like_count:
            top_pin_by_category[pin.category_id] = pin
    popular_pin_ids = {
        pin.pin_id for pin in top_pin_by_category.values() if pin.like_count > 0
    }

    items = []
    for pin in pins:
        left_percent = TIMELINE_START_PERCENT + pin.timeline_position * TIMELINE_WIDTH_PERCENT
        items.append({
            'pin': pin,
            'left_percent': round(left_percent, 2),
            'is_popular': pin.pin_id in popular_pin_ids,
        })
    return items


def pin_list(request):
    """탐색 타임라인: 전체 공개 핀 조회, 카테고리별 필터링"""
    category_id = request.GET.get('category')

    pins = Pin.objects.select_related('category', 'user').order_by('created_at')
    if category_id:
        pins = pins.filter(category_id=category_id)

    liked_ids, scraped_ids = set(), set()
    if request.user.is_authenticated:
        liked_ids = set(
            PinLike.objects.filter(user=request.user).values_list('pin_id', flat=True)
        )
        scraped_ids = set(
            PinScrap.objects.filter(user=request.user).values_list('pin_id', flat=True)
        )

    categories, selected_category = _category_tab_context(category_id)

    context = {
        'pins': pins,
        'timeline_pins': _timeline_positions(pins),
        'categories': categories,
        'selected_category': selected_category,
        'liked_ids': liked_ids,
        'scraped_ids': scraped_ids,
    }
    return render(request, 'community/pin_list.html', context)


@login_required
def my_timeline(request):
    """내 타임라인: 내가 작성한 핀만 조회, 카테고리별 필터링"""
    category_id = request.GET.get('category')

    my_pins = Pin.objects.filter(user=request.user).order_by('created_at')
    if category_id:
        my_pins = my_pins.filter(category_id=category_id)

    categories, selected_category = _category_tab_context(category_id)

    context = {
        'my_pins': my_pins,
        'timeline_pins': _timeline_positions(my_pins),
        'categories': categories,
        'selected_category': selected_category,
    }
    return render(request, 'community/my_timeline.html', context)


def pin_detail(request, pin_id):
    pin = get_object_or_404(Pin, pin_id=pin_id)
    is_liked = request.user.is_authenticated and pin.likes.filter(user=request.user).exists()
    is_scraped = request.user.is_authenticated and pin.scraps.filter(user=request.user).exists()
    context = {'pin': pin, 'is_liked': is_liked, 'is_scraped': is_scraped}
    return render(request, 'community/pin_detail.html', context)


@login_required
def pin_create(request):
    if request.method == 'POST':
        form = PinForm(request.POST)
        if form.is_valid():
            pin = form.save(commit=False)
            pin.user = request.user

            position = request.POST.get('timeline_position')
            if position:
                try:
                    pin.timeline_position = max(0.0, min(1.0, float(position)))
                except ValueError:
                    pass

            pin.save()
            return redirect('community:pin_list')
    else:
        form = PinForm()
    return render(request, 'community/pin_form.html', {'form': form})


@login_required
def pin_update(request, pin_id):
    pin = get_object_or_404(Pin, pin_id=pin_id)
    if pin.user_id != request.user.id:
        return HttpResponseForbidden('본인이 작성한 핀만 수정할 수 있습니다.')

    if request.method == 'POST':
        form = PinForm(request.POST, instance=pin)
        if form.is_valid():
            form.save()
            # 타임라인 화면에서 그 자리(말풍선)에서 바로 수정하는 흐름이라
            # 저장 후에는 상세 페이지가 아니라 원래 있던 화면으로 되돌아감
            return redirect(request.META.get('HTTP_REFERER') or 'community:pin_detail', pin_id=pin.pin_id)
    else:
        form = PinForm(instance=pin)
    return render(request, 'community/pin_form.html', {'form': form})


@login_required
def pin_delete(request, pin_id):
    pin = get_object_or_404(Pin, pin_id=pin_id)
    if pin.user_id != request.user.id:
        return HttpResponseForbidden('본인이 작성한 핀만 삭제할 수 있습니다.')

    if request.method == 'POST':
        pin.delete()
        return redirect('community:pin_list')
    return render(request, 'community/pin_confirm_delete.html', {'pin': pin})


@login_required
def pin_like_toggle(request, pin_id):
    pin = get_object_or_404(Pin, pin_id=pin_id)
    like, created = PinLike.objects.get_or_create(pin=pin, user=request.user)
    if not created:
        like.delete()
    return redirect(request.META.get('HTTP_REFERER') or 'community:pin_list')


@login_required
def pin_scrap_toggle(request, pin_id):
    pin = get_object_or_404(Pin, pin_id=pin_id)
    scrap, created = PinScrap.objects.get_or_create(pin=pin, user=request.user)
    if not created:
        scrap.delete()
    return redirect(request.META.get('HTTP_REFERER') or 'community:pin_list')