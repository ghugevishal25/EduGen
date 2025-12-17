# course_builder/models.py
from django.db import models
import uuid

class Course(models.Model):
    # UUIDs are better than simple IDs for public URLs
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    topic = models.CharField(max_length=255)
    target_audience = models.CharField(max_length=100, default="Beginner")
    created_at = models.DateTimeField(auto_now_add=True)
    
    # Status tracks the AI generation process
    STATUS_CHOICES = [
        ('pending', 'Pending'),
        ('processing', 'Processing'),
        ('completed', 'Completed'),
        ('failed', 'Failed'),
    ]
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending')
    
    def __str__(self):
        return f"{self.topic} ({self.status})"

class Module(models.Model):
    course = models.ForeignKey(Course, on_delete=models.CASCADE, related_name='modules')
    title = models.CharField(max_length=255)
    order = models.PositiveIntegerField()
    content = models.TextField() # The AI-written explanation
    youtube_url = models.URLField(blank=True, null=True) # YouTube video recommendation
    image_url = models.URLField(blank=True, null=True) # Image suggestion
    video_url = models.URLField(blank=True, null=True)
    related_links = models.JSONField(default=list, blank=True) # List of related website links [{"title": "...", "url": "..."}]
    diagram_url = models.URLField(blank=True, null=True) # Diagram/flowchart image URL
    needs_diagram = models.BooleanField(default=False) # Flag if this topic needs a diagram

    class Meta:
        ordering = ['order']
        
    def __str__(self):
        return f"{self.order}. {self.title}"