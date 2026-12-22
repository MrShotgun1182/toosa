from django.contrib import admin

from .models import AnimationOrder


@admin.register(AnimationOrder)
class AnimationOrderAdmin(admin.ModelAdmin):
    list_display = ("name", "phone", "created_at", "reviewed")
    list_filter = ("reviewed", "created_at")
    search_fields = ("name", "phone", "description")
    readonly_fields = ("name", "phone", "description", "created_at")
    list_per_page = 25

    def has_add_permission(self, request):
        return False
