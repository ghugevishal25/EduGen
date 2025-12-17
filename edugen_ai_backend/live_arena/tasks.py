# live_arena/tasks.py
from celery import shared_task
from .models import Quiz, Question
import google.generativeai as genai
import json
import os
import time
from dotenv import load_dotenv 

load_dotenv()

api_key = os.getenv("GOOGLE_API_KEY")
if api_key:
    genai.configure(api_key=api_key)

@shared_task(bind=True, max_retries=3, default_retry_delay=35)
def generate_quiz_questions(self, quiz_id):
    try:
        quiz = Quiz.objects.get(id=quiz_id)
        
        if not api_key:
            return "Error: No GOOGLE_API_KEY found in .env file."

        print(f"🤖 Gemini is generating questions for: {quiz.topic}...")

        # Use gemini-flash-latest - stable and available
        model = genai.GenerativeModel('gemini-flash-latest')

        prompt = f"""
        You are a quiz generator. Create 5 multiple choice questions about: {quiz.topic}.
        
        CRITICAL INSTRUCTION: Return ONLY raw JSON. Do not use Markdown formatting (no ```json).
        
        Format:
        {{
            "questions": [
                {{
                    "text": "Question text here?",
                    "a": "Option A",
                    "b": "Option B",
                    "c": "Option C",
                    "d": "Option D",
                    "correct": "A" 
                }}
            ]
        }}
        """

        try:
            response = model.generate_content(prompt)
        except Exception as api_error:
            error_msg = str(api_error)
            # Check if it's a rate limit error
            if 'quota' in error_msg.lower() or 'rate' in error_msg.lower():
                print(f"⚠️ Rate limit hit. Retrying in 35 seconds...")
                # Retry the task after delay
                raise self.retry(exc=api_error, countdown=35)
            else:
                raise api_error
        
        # Clean and Parse Response
        raw_text = response.text.replace("```json", "").replace("```", "").strip()
        
        data = json.loads(raw_text)
        questions = data.get('questions', [])

        for i, q in enumerate(questions):
            # Normalize correct answer to uppercase single letter
            correct = q['correct'].strip().upper()
            if len(correct) > 1:
                correct = correct[0]  # Take first character if it's like "A)" or "A."
            
            print(f"Question {i+1}: correct_answer = '{correct}'")
            
            Question.objects.create(
                quiz=quiz,
                text=q['text'],
                option_a=q['a'],
                option_b=q['b'],
                option_c=q['c'],
                option_d=q['d'],
                correct_answer=correct,
                order=i+1
            )
            
        quiz.status = 'active'
        quiz.save()
        return f"Quiz {quiz.room_code} generated with {len(questions)} questions using Gemini."

    except Exception as e:
        print(f"Error generating quiz: {e}")
        return f"Error: {str(e)}"