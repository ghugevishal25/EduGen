"""
ASGI config for edugen_ai project.

It exposes the ASGI callable as a module-level variable named ``application``.

For more information on this file, see
https://docs.djangoproject.com/en/5.2/howto/deployment/asgi/
"""

# import os

# from django.core.asgi import get_asgi_application

# os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'edugen_ai.settings')

# application = get_asgi_application()

# edugen_ai/asgi.py
import os
from django.core.asgi import get_asgi_application
from channels.routing import ProtocolTypeRouter, URLRouter
from channels.auth import AuthMiddlewareStack
import live_arena.routing  # Import our new routing

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'edugen_ai.settings')

application = ProtocolTypeRouter({
    "http": get_asgi_application(), # Handle normal requests (Django REST Framework)
    
    # Handle WebSocket requests (Live Quiz)
    "websocket": AuthMiddlewareStack(
        URLRouter(
            live_arena.routing.websocket_urlpatterns
        )
    ),
})