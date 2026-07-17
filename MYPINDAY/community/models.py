from django.db import models

# Create your models here.
from django.conf import settings
from django.db import models


class Category(models.Model):
    """핀 카테고리: 신체변화 / 정신변화 / 극복방법"""
    category_id = models.AutoField(primary_key=True)
    category_name = models.CharField(max_length=50, unique=True)

    class Meta:
        db_table = 'categories'

    def __str__(self):
        return self.category_name


class Pin(models.Model):
    """지도 위에 꽂히는 핀(경험 공유 게시글)"""
    pin_id = models.AutoField(primary_key=True)
    content = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    timeline_position = models.FloatField(
        default=0.5,
        help_text='타임라인에서의 위치 (0.0~1.0 비율, 사용자가 클릭한 지점)',
    )

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        db_column='user_id',
        related_name='pins',
    )
    category = models.ForeignKey(
        Category,
        on_delete=models.CASCADE,
        db_column='category_id',
        related_name='pins',
    )

    class Meta:
        db_table = 'pins'
        ordering = ['-created_at']

    def __str__(self):
        return f'Pin({self.pin_id})'

    @property
    def like_count(self):
        return self.likes.count()

    @property
    def scrap_count(self):
        return self.scraps.count()


class PinLike(models.Model):
    """핀 좋아요 (사용자-핀 조합, 중복 방지)"""
    pin_like_id = models.AutoField(primary_key=True)
    created_at = models.DateTimeField(auto_now_add=True)

    pin = models.ForeignKey(
        Pin, on_delete=models.CASCADE, db_column='pin_id', related_name='likes'
    )
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        db_column='user_id',
        related_name='pin_likes',
    )

    class Meta:
        db_table = 'pin_likes'
        constraints = [
            models.UniqueConstraint(fields=['pin', 'user'], name='unique_pin_like')
        ]

    def __str__(self):
        return f'Like(pin={self.pin_id}, user={self.user_id})'


class PinScrap(models.Model):
    """핀 스크랩 (사용자-핀 조합, 중복 방지)"""
    pin_scrap_id = models.AutoField(primary_key=True)
    created_at = models.DateTimeField(auto_now_add=True)

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        db_column='user_id',
        related_name='pin_scraps',
    )
    pin = models.ForeignKey(
        Pin, on_delete=models.CASCADE, db_column='pin_id', related_name='scraps'
    )

    class Meta:
        db_table = 'pin_scraps'
        constraints = [
            models.UniqueConstraint(fields=['user', 'pin'], name='unique_pin_scrap')
        ]

    def __str__(self):
        return f'Scrap(pin={self.pin_id}, user={self.user_id})'