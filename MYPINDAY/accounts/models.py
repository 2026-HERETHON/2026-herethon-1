from django.contrib.auth.models import AbstractUser
from django.db import models

class User(AbstractUser):
    # 기획서 양식에 맞춘 필수 이메일 필드 (중복 가입 방지)
    email = models.EmailField(unique=True, verbose_name="이메일")
    
    # 3가지 상태 선택 필드
    STATUS_CHOICES = [
        ('START', '변화시작'),
        ('PROGRESS', '완경 진행중'),
        ('POST', '완경 이후'),
    ]
    
    current_status = models.CharField(
        max_length=10, 
        choices=STATUS_CHOICES, 
        blank=True, 
        null=True,
        verbose_name="현재 상태"
    )

    def __str__(self):
        return f"{self.username} ({self.get_current_status_display() or '상태 미선택'})"