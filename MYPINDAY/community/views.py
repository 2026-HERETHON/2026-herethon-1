from django.contrib.auth.decorators import login_required
from django.http import HttpResponseForbidden
from django.shortcuts import get_object_or_404, redirect, render

from .forms import PinForm
from .models import Category, Pin, PinLike, PinScrap


def _category_tab_context(category_id):
    categories = list(Category.objects.all())
    selected_category = int(category_id) if category_id else None
    return categories, selected_category


def pin_list(request):
    """탐색 타임라인: 전체 공개 핀 조회, 카테고리별 필터링"""
    category_id = request.GET.get('category')

    pins = Pin.objects.select_related('category', 'user').all()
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

    my_pins = Pin.objects.filter(user=request.user)
    if category_id:
        my_pins = my_pins.filter(category_id=category_id)

    categories, selected_category = _category_tab_context(category_id)

    context = {
        'my_pins': my_pins,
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
            return redirect('community:pin_detail', pin_id=pin.pin_id)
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