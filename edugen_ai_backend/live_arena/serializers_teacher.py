from rest_framework import serializers
from .models import Teacher

class TeacherSignupSerializer(serializers.ModelSerializer):
    class Meta:
        model = Teacher
        fields = ['username', 'email', 'full_name', 'password']
        extra_kwargs = {'password': {'write_only': True}}
    
    def create(self, validated_data):
        teacher = Teacher(**validated_data)
        teacher.set_password(validated_data['password'])
        teacher.save()
        return teacher

class TeacherLoginSerializer(serializers.Serializer):
    username = serializers.CharField(max_length=150)
    password = serializers.CharField(write_only=True)
