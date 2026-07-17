from django.contrib.auth.decorators import login_required
from django.db.models import Q
from django.http import HttpResponseForbidden
from django.shortcuts import get_object_or_404, redirect, render

from .forms import PinForm
from .models import Category, Pin, PinLike, PinScrap


def _category_tab_context(category_id):
    categories = list(Category.objects.all())
    selected_category = int(category_id) if category_id else None
    return categories, selected_category


TIMELINE_START_PERCENT = 17.13
TIMELINE_WIDTH_PERCENT = 65.39


def _timeline_positions(pins):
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


def my_timeline(request):
    if not request.user.is_authenticated:
        return redirect('home:login_required')

    category_id = request.GET.get('category')

    my_pins = (
        Pin.objects.select_related('category', 'user')
        .filter(Q(user=request.user) | Q(scraps__user=request.user))
        .distinct()
        .order_by('created_at')
    )
    if category_id:
        my_pins = my_pins.filter(category_id=category_id)

    liked_ids = set(
        PinLike.objects.filter(user=request.user).values_list('pin_id', flat=True)
    )
    scraped_ids = set(
        PinScrap.objects.filter(user=request.user).values_list('pin_id', flat=True)
    )

    categories, selected_category = _category_tab_context(category_id)

    context = {
        'my_pins': my_pins,
        'timeline_pins': _timeline_positions(my_pins),
        'categories': categories,
        'selected_category': selected_category,
        'liked_ids': liked_ids,
        'scraped_ids': scraped_ids,
    }
    return render(request, 'community/my_timeline.html', context)


def pin_detail(request, pin_id):
    pin = get_object_or_404(Pin, pin_id=pin_id)
    is_liked = request.user.is_authenticated and pin.likes.filter(user=request.user).exists()
    is_scraped = request.user.is_authenticated and pin.scraps.filter(user=request.user).exists()
    context = {'pin': pin, 'is_liked': is_liked, 'is_scraped': is_scraped}
    return render(request, 'community/pin_detail.html', context)


def pin_create(request):
    if not request.user.is_authenticated:
        return redirect('home:login_required')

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


def pin_like_toggle(request, pin_id):
    if not request.user.is_authenticated:
        return redirect('home:login_required')

    pin = get_object_or_404(Pin, pin_id=pin_id)
    like, created = PinLike.objects.get_or_create(pin=pin, user=request.user)
    if not created:
        like.delete()
    return redirect(request.META.get('HTTP_REFERER') or 'community:pin_list')


def pin_scrap_toggle(request, pin_id):
    if not request.user.is_authenticated:
        return redirect('home:login_required')

    pin = get_object_or_404(Pin, pin_id=pin_id)
    scrap, created = PinScrap.objects.get_or_create(pin=pin, user=request.user)
    if not created:
        scrap.delete()
    return redirect(request.META.get('HTTP_REFERER') or 'community:pin_list')