import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'edugen_ai.settings')
django.setup()

from live_arena.models import Teacher

# Test the password hashing
print("\n=== Testing Teacher Authentication ===\n")

# Get all teachers
teachers = Teacher.objects.all()
print(f"Total teachers in database: {teachers.count()}")

for teacher in teachers:
    print(f"\nTeacher: {teacher.username}")
    print(f"Email: {teacher.email}")
    print(f"Password hash: {teacher.password[:60]}...")
    
    # Test password
    test_password = input(f"\nEnter password to test for {teacher.username}: ")
    result = teacher.check_password(test_password)
    print(f"Password check result: {result}")
