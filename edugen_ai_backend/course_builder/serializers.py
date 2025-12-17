# course_builder/serializers.py
from rest_framework import serializers
from .models import Course, Module

# 1. ModuleSerializer MUST come first because CourseSerializer uses it.
class ModuleSerializer(serializers.ModelSerializer):
    class Meta:
        model = Module
        fields = ['id', 'title', 'content', 'order', 'youtube_url', 'image_url', 'related_links', 'diagram_url', 'needs_diagram']

# 2. CourseSerializer
class CourseSerializer(serializers.ModelSerializer):
    # This line tells Django to include the list of modules inside the course JSON
    modules = ModuleSerializer(many=True, read_only=True)
    
    class Meta:
        model = Course
        fields = ['id', 'topic', 'target_audience', 'status', 'created_at', 'modules']
        read_only_fields = ['status', 'created_at']