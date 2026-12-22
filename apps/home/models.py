from django.db import models


class AnimationOrder(models.Model):
    name = models.CharField("نام و نام خانوادگی", max_length=100)
    phone = models.CharField("شماره تماس", max_length=16)
    description = models.TextField("توضیحات سفارش", max_length=3000)
    created_at = models.DateTimeField("زمان ثبت", auto_now_add=True)
    reviewed = models.BooleanField("بررسی شده", default=False)

    class Meta:
        verbose_name = "سفارش انیمیشن"
        verbose_name_plural = "سفارش‌های انیمیشن"
        ordering = ["-created_at", "-pk"]

    def __str__(self):
        return f"{self.name} (#{self.pk})"
