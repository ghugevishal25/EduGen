# live_arena/routing.py
from django.urls import re_path
from . import consumers

websocket_urlpatterns = [
    # Allow connections to ws://localhost:8000/ws/quiz/ROOM_NAME/
    re_path(r'ws/quiz/(?P<room_name>\w+)/$', consumers.QuizConsumer.as_asgi()),
]