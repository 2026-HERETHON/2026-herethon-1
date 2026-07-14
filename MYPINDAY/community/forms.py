from django import forms

from .models import Pin


class PinForm(forms.ModelForm):
    class Meta:
        model = Pin
        fields = ['content', 'category']
        widgets = {
            'content': forms.Textarea(attrs={
                'rows': 4,
                'placeholder': '오늘의 경험을 기록해보세요',
            }),
        }