from django.shortcuts import render

# Create your views here.
from rest_framework import viewsets, status
from rest_framework.decorators import api_view
from rest_framework.response import Response
from .models import Quiz, Teacher
from .serializers import QuizSerializer
from .tasks import generate_quiz_questions
import secrets

class QuizViewSet(viewsets.ModelViewSet):
    queryset = Quiz.objects.all()
    serializer_class = QuizSerializer
    lookup_field = 'room_code' # Allow finding quiz by room code (e.g., /api/quizzes/MATH101/)

    def create(self, request, *args, **kwargs):
        # User provides topic and room_code
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        
        # Try to associate with teacher if username is provided
        teacher_username = request.data.get('teacher_username')
        if teacher_username:
            try:
                teacher = Teacher.objects.get(username=teacher_username)
                quiz = serializer.save(teacher=teacher)
                print(f"✅ Quiz linked to teacher: {teacher.username}")
            except Teacher.DoesNotExist:
                quiz = serializer.save()
                print(f"⚠️ Teacher not found: {teacher_username}")
        else:
            quiz = serializer.save()
            print(f"ℹ️ Quiz created without teacher association")

        # Trigger AI - Convert UUID to string for Celery
        generate_quiz_questions.delay(str(quiz.id))
        
        print(f"✅ Quiz created: {quiz.room_code} - Task queued for ID: {quiz.id}")

        return Response(serializer.data, status=status.HTTP_201_CREATED)

@api_view(['POST'])
def teacher_signup(request):
    username = request.data.get('username')
    email = request.data.get('email')
    password = request.data.get('password')
    full_name = request.data.get('full_name')
    
    print(f"📝 Signup attempt - Username: {username}, Email: {email}")
    
    if not all([username, email, password, full_name]):
        return Response({'error': 'All fields are required'}, status=status.HTTP_400_BAD_REQUEST)
    
    if Teacher.objects.filter(username=username).exists():
        return Response({'error': 'Username already exists'}, status=status.HTTP_400_BAD_REQUEST)
    
    if Teacher.objects.filter(email=email).exists():
        return Response({'error': 'Email already exists'}, status=status.HTTP_400_BAD_REQUEST)
    
    teacher = Teacher(username=username, email=email, full_name=full_name)
    teacher.set_password(password)
    teacher.save()
    
    print(f"✅ Teacher created: {teacher.username}")
    print(f"🔐 Password hash stored: {teacher.password[:50]}...")
    
    return Response({
        'message': 'Teacher account created successfully',
        'username': teacher.username
    }, status=status.HTTP_201_CREATED)

@api_view(['POST'])
def teacher_login(request):
    username = request.data.get('username')
    password = request.data.get('password')
    
    print(f"🔍 Login attempt - Username: {username}")
    
    if not username or not password:
        return Response({'error': 'Username and password required'}, status=status.HTTP_400_BAD_REQUEST)
    
    try:
        teacher = Teacher.objects.get(username=username)
        print(f"✅ Teacher found: {teacher.username}")
        print(f"🔐 Stored password hash: {teacher.password[:50]}...")
        
        password_check = teacher.check_password(password)
        print(f"🔑 Password check result: {password_check}")
        
        if password_check:
            # Generate a simple token (in production, use JWT or Django Token Auth)
            token = secrets.token_urlsafe(32)
            return Response({
                'message': 'Login successful',
                'token': token,
                'username': teacher.username,
                'email': teacher.email,
                'full_name': teacher.full_name
            }, status=status.HTTP_200_OK)
        else:
            print("❌ Password check failed")
            return Response({'error': 'Invalid credentials'}, status=status.HTTP_401_UNAUTHORIZED)
    except Teacher.DoesNotExist:
        print(f"❌ Teacher not found with username: {username}")
        return Response({'error': 'Invalid credentials'}, status=status.HTTP_401_UNAUTHORIZED)

@api_view(['GET'])
def teacher_stats(request, username):
    """Get statistics for a teacher including quiz count and student reaches"""
    try:
        teacher = Teacher.objects.get(username=username)
        from .models import StudentAttempt
        
        # Get all quizzes created by this teacher
        quizzes = teacher.quizzes.all()
        quiz_count = quizzes.count()
        
        # Get total number of question generated
        total_questions = sum(quiz.questions.count() for quiz in quizzes)
        
        # Get total student attempts across all teacher's quizzes
        total_students = StudentAttempt.objects.filter(quiz__teacher=teacher).count()
        
        return Response({
            'quizzes_created': quiz_count,
            'students_reached': total_students,
            'questions_generated': total_questions
        }, status=status.HTTP_200_OK)
    except Teacher.DoesNotExist:
        return Response({'error': 'Teacher not found'}, status=status.HTTP_404_NOT_FOUND)

@api_view(['GET'])
def teacher_quiz_history(request, username):
    """Get all quizzes created by a teacher with student attempt counts"""
    try:
        teacher = Teacher.objects.get(username=username)
        from .models import StudentAttempt
        
        quizzes = teacher.quizzes.all().order_by('-created_at')
        quiz_data = []
        
        for quiz in quizzes:
            attempts = StudentAttempt.objects.filter(quiz=quiz)
            quiz_data.append({
                'id': str(quiz.id),
                'topic': quiz.topic,
                'room_code': quiz.room_code,
                'created_at': quiz.created_at,
                'status': quiz.status,
                'question_count': quiz.questions.count(),
                'student_count': attempts.count(),
                'average_score': round(sum(a.percentage for a in attempts) / attempts.count(), 1) if attempts.count() > 0 else 0
            })
        
        return Response(quiz_data, status=status.HTTP_200_OK)
    except Teacher.DoesNotExist:
        return Response({'error': 'Teacher not found'}, status=status.HTTP_404_NOT_FOUND)

@api_view(['GET'])
def quiz_student_attempts(request, room_code):
    """Get all student attempts for a specific quiz"""
    try:
        quiz = Quiz.objects.get(room_code=room_code)
        from .models import StudentAttempt
        
        attempts = StudentAttempt.objects.filter(quiz=quiz).order_by('-completed_at')
        attempt_data = [{
            'student_name': attempt.student_name,
            'score': attempt.score,
            'total_questions': attempt.total_questions,
            'percentage': attempt.percentage,
            'completed_at': attempt.completed_at
        } for attempt in attempts]
        
        return Response(attempt_data, status=status.HTTP_200_OK)
    except Quiz.DoesNotExist:
        return Response({'error': 'Quiz not found'}, status=status.HTTP_404_NOT_FOUND)

@api_view(['POST'])
def submit_quiz_attempt(request):
    """Submit a student's quiz attempt"""
    from .models import StudentAttempt
    
    quiz_id = request.data.get('quiz_id')
    student_name = request.data.get('student_name', 'Anonymous')
    score = request.data.get('score')
    total_questions = request.data.get('total_questions')
    
    try:
        quiz = Quiz.objects.get(id=quiz_id)
        percentage = round((score / total_questions * 100), 1) if total_questions > 0 else 0
        
        attempt = StudentAttempt.objects.create(
            quiz=quiz,
            student_name=student_name,
            score=score,
            total_questions=total_questions,
            percentage=percentage
        )
        
        return Response({
            'message': 'Quiz submitted successfully',
            'attempt_id': attempt.id
        }, status=status.HTTP_201_CREATED)
    except Quiz.DoesNotExist:
        return Response({'error': 'Quiz not found'}, status=status.HTTP_404_NOT_FOUND)

@api_view(['GET'])
def teacher_quiz_history(request, username):
    """Get all quizzes created by a teacher with student attempt statistics"""
    try:
        teacher = Teacher.objects.get(username=username)
        quizzes = Quiz.objects.filter(teacher=teacher).order_by('-created_at')
        
        quiz_data = []
        for quiz in quizzes:
            attempts = quiz.attempts.all()
            total_attempts = attempts.count()
            avg_score = 0
            
            if total_attempts > 0:
                total_score = sum(attempt.percentage for attempt in attempts)
                avg_score = round(total_score / total_attempts, 1)
            
            quiz_data.append({
                'id': str(quiz.id),
                'topic': quiz.topic,
                'room_code': quiz.room_code,
                'created_at': quiz.created_at,
                'status': quiz.status,
                'question_count': quiz.questions.count(),
                'total_students': total_attempts,
                'average_score': avg_score
            })
        
        return Response({
            'teacher': teacher.full_name,
            'total_quizzes': len(quiz_data),
            'quizzes': quiz_data
        }, status=status.HTTP_200_OK)
    except Teacher.DoesNotExist:
        return Response({'error': 'Teacher not found'}, status=status.HTTP_404_NOT_FOUND)

@api_view(['GET'])
def quiz_student_attempts(request, quiz_id):
    """Get all student attempts for a specific quiz"""
    try:
        quiz = Quiz.objects.get(id=quiz_id)
        from .models import StudentAttempt
        
        attempts = StudentAttempt.objects.filter(quiz=quiz).order_by('-submitted_at')
        
        attempts_data = [{
            'id': attempt.id,
            'student_name': attempt.student_name,
            'score': attempt.score,
            'total_questions': attempt.total_questions,
            'percentage': attempt.percentage,
            'submitted_at': attempt.submitted_at
        } for attempt in attempts]
        
        return Response({
            'quiz_topic': quiz.topic,
            'room_code': quiz.room_code,
            'total_attempts': len(attempts_data),
            'attempts': attempts_data
        }, status=status.HTTP_200_OK)
    except Quiz.DoesNotExist:
        return Response({'error': 'Quiz not found'}, status=status.HTTP_404_NOT_FOUND)
