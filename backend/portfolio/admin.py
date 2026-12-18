from django.contrib import admin
from .models import Message, Project


@admin.register(Project)
class ProjectAdmin(admin.ModelAdmin):
    list_display = ("order", "title")
    list_editable = ("title",)


@admin.register(Message)
class MessageAdmin(admin.ModelAdmin):
    list_display = ("name", "email", "created_at")
    readonly_fields = ("name", "email", "body", "ip", "created_at")
