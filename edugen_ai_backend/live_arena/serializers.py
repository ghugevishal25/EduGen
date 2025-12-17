from rest_framework import serializers
from .models import Quiz, Question

class QuestionSerializer(serializers.ModelSerializer):
    class Meta:
        model = Question
        fields = ['id', 'text', 'option_a', 'option_b', 'option_c', 'option_d', 'correct_answer', 'order']

class QuizSerializer(serializers.ModelSerializer):
    questions = QuestionSerializer(many=True, read_only=True)
    teacher_username = serializers.CharField(write_only=True, required=False)
    
    class Meta:
        model = Quiz
        fields = ['id', 'topic', 'room_code', 'status', 'questions', 'teacher', 'teacher_username', 'created_at']
        read_only_fields = ['teacher', 'created_at']
    
    def create(self, validated_data):
        teacher_username = validated_data.pop('teacher_username', None)
        
        if teacher_username:
            from .models import Teacher
            try:
                teacher = Teacher.objects.get(username=teacher_username)
                validated_data['teacher'] = teacher
            except Teacher.DoesNotExist:
                pass
        
        return super().create(validated_data)