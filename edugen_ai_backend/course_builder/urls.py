# course_builder/urls.py
from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import CourseViewSet

# Create a router and register our viewset with it.
# This automatically creates the URL structure for us:
# GET /courses/ -> List all courses
# POST /courses/ -> Create new course
# GET /courses/{id}/ -> Get specific course details
router = DefaultRouter()
router.register(r'courses', CourseViewSet)

# The API URLs are now determined automatically by the router.
urlpatterns = [
    path('', include(router.urls)),
]