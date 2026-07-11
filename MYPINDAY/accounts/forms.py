from django import forms
from django.contrib.auth import get_user_model
from django.contrib.auth.forms import UserCreationForm
from django.contrib.auth.forms import PasswordResetForm

User = get_user_model()

class SignUpForm(UserCreationForm):
    # 이메일을 필수 입력 필드로 지정
    email = forms.EmailField(required=True, label="이메일")
    
    # 상태 선택 필드 추가
    STATUS_CHOICES = [
        ('START', '변화시작'),
        ('PROGRESS', '완경 진행중'),
        ('POST', '완경 이후'),
    ]
    current_status = forms.ChoiceField(
        choices=STATUS_CHOICES, 
        widget=forms.RadioSelect, # 라디오 버튼 형태로 보이게 설정
        label="현재 상태",
        required=True
    )

    class Meta(UserCreationForm.Meta):
        model = User
        # 회원가입 창에 띄울 필드 순서 (아이디, 이메일, 비밀번호는 자동 포함)
        fields = UserCreationForm.Meta.fields + ('email', 'current_status')

    # 이메일 중복 확인 검증 로직
    def clean_email(self):
        email = self.cleaned_data.get('email')
        if User.objects.filter(email=email).exists():
            raise forms.ValidationError("이미 가입된 이메일입니다.")
        return email
    
class CustomPasswordResetForm(PasswordResetForm):
    def clean_email(self):
        email = self.cleaned_data.get('email')
        if not User.objects.filter(email=email).exists():
            raise forms.ValidationError("가입되지 않은 이메일입니다.")
        return email