from django.contrib import admin
from django.urls import path
from ninja import NinjaAPI
from applications.api import router as applications_router

api = NinjaAPI(
    title="Workflow Tracker API",
    description="Application workflow tracker - Draft through Approved/Rejected.",
    version="1.0.0",
)

api.add_router("/applications", applications_router)

urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/", api.urls),
]
