# live_arena/consumers.py
import json
from channels.generic.websocket import AsyncWebsocketConsumer

class QuizConsumer(AsyncWebsocketConsumer):
    async def connect(self):
        # 1. Get the room name from the URL (e.g., "math101")
        self.room_name = self.scope['url_route']['kwargs']['room_name']
        self.room_group_name = f'quiz_{self.room_name}'

        # 2. Join the "Group" (Redis handles this)
        await self.channel_layer.group_add(
            self.room_group_name,
            self.channel_name
        )

        # 3. Accept the connection
        await self.accept()

    async def disconnect(self, close_code):
        # Leave the group
        await self.channel_layer.group_discard(
            self.room_group_name,
            self.channel_name
        )

    # --- Handling Messages ---

    # Receive message from WebSocket (User sends something)
    async def receive(self, text_data):
        data = json.loads(text_data)
        message_type = data.get('type')
        content = data.get('content')

        # Broadcast the message to the entire group (Everyone in the room)
        await self.channel_layer.group_send(
            self.room_group_name,
            {
                'type': 'quiz_message', # This matches the function name below
                'message': content,
                'sender': message_type # e.g., 'instructor' or 'student'
            }
        )

    # Receive message from Room Group (Redis tells us something happened)
    async def quiz_message(self, event):
        message = event['message']
        sender = event['sender']

        # Send it down to the User's browser
        await self.send(text_data=json.dumps({
            'message': message,
            'sender': sender
        }))