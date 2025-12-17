from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import (
    QuizViewSet, teacher_signup, teacher_login, 
    teacher_stats, teacher_quiz_history, quiz_student_attempts, submit_quiz_attempt
)

router = DefaultRouter()
router.register(r'quizzes', QuizViewSet)

urlpatterns = [
    path('', include(router.urls)),
    path('teachers/signup/', teacher_signup, name='teacher-signup'),
    path('teachers/login/', teacher_login, name='teacher-login'),
    path('teachers/<str:username>/stats/', teacher_stats, name='teacher-stats'),
    path('teachers/<str:username>/quiz-history/', teacher_quiz_history, name='teacher-quiz-history'),
    path('quizzes/<str:room_code>/attempts/', quiz_student_attempts, name='quiz-attempts'),
    path('quiz-attempts/submit/', submit_quiz_attempt, name='submit-quiz-attempt'),
]