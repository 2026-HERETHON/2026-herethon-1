from django.shortcuts import render, redirect
from django.contrib.auth import login as auth_login
from django.contrib.auth.forms import AuthenticationForm
from django.http import JsonResponse
from django.contrib.auth import get_user_model
from .forms import SignUpForm
from django.contrib.auth import logout
from django.contrib.auth.decorators import login_required
from django.contrib import messages

User = get_user_model()

def signup(request):
    if request.method == 'POST':
        form = SignUpForm(request.POST)
        if form.is_valid():
            user = form.save()
            auth_login(request, user)
            return redirect('signup_complete')
    else:
        form = SignUpForm()
    
    return render(request, 'accounts/signup.html', {'form': form})

def signup_complete(request):
    return render(request, 'accounts/signup_complete.html')

def login(request):
    if request.method == 'POST':
        form = AuthenticationForm(request, data=request.POST)
        if form.is_valid():
            user = form.get_user()
            auth_login(request, user)
            if not user.current_status:
                return redirect('select_status')
            return redirect('home:home')
    else:
        form = AuthenticationForm()

    return render(request, 'accounts/login.html', {'form': form})

def check_email(request):
    email = request.GET.get('email', None)
    exists = User.objects.filter(email=email).exists()
    return JsonResponse({'is_taken': exists})

def check_username(request):
    username = request.GET.get('username', None)
    exists = User.objects.filter(username=username).exists()
    return JsonResponse({'is_taken': exists})

@login_required
def logout_view(request):
    if request.method == 'POST':
        logout(request)
        return redirect('login')

    return render(request, 'accounts/logout_confirm.html')
    
@login_required
def select_status_view(request):
    if request.method == 'POST':
        status = request.POST.get('current_status')
        valid_values = [value for value, _ in User.STATUS_CHOICES]

        if status in valid_values:
            request.user.current_status = status
            request.user.save(update_fields=['current_status'])
            return redirect('home:home')

        messages.error(request, "상태를 선택해주세요.")

    return render(request, 'accounts/select_status.html')


@login_required
def delete_account_view(request):
    if request.method == 'POST':
        user = request.user
        user.delete()
        messages.success(request, "계정 탈퇴가 완료되었습니다.")
        return redirect('signup')

    return render(request, 'accounts/delete_account_confirm.html')