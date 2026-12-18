from django.urls import path
from . import views

urlpatterns = [
    path("projects/", views.projects),
    path("contact/", views.contact),
    path("resumes/<slug:slug>/", views.resume),
]
