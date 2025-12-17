from django.shortcuts import render

# Create your views here.
# course_builder/views.py
from rest_framework import viewsets, status
from rest_framework.response import Response
from .models import Course
from .serializers import CourseSerializer
from .tasks import generate_course_content

class CourseViewSet(viewsets.ModelViewSet):
    # Order by newest first so the user sees their new course at the top
    queryset = Course.objects.all().order_by('-created_at')
    serializer_class = CourseSerializer

    # We override the standard 'create' method to add the AI trigger
    def create(self, request, *args, **kwargs):
        # 1. Validate and save the data to the database
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        course = serializer.save()
        
        # 2. TRIGGER THE BACKGROUND WORKER (The "Magic" Step)
        # .delay() is what sends the task to Redis/Celery
        generate_course_content.delay(course.id)
        
        # 3. Return a response immediately 
        # (The user gets a "201 Created" while the AI is still thinking)
        headers = self.get_success_headers(serializer.data)
        return Response(serializer.data, status=status.HTTP_201_CREATED, headers=headers)