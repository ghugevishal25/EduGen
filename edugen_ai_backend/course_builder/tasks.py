# course_builder/tasks.py
from celery import shared_task
from .models import Course, Module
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
def generate_course_content(self, course_id):
    try:
        course = Course.objects.get(id=course_id)
        course.status = 'processing'
        course.save()
        
        if not api_key:
            return "Error: No GOOGLE_API_KEY found in .env file."

        print(f"🤖 Gemini is generating course: {course.topic}...")

        # Use gemini-flash-latest - stable and available
        model = genai.GenerativeModel('gemini-flash-latest') 

        prompt = f"""
        You are an expert educator. Create a comprehensive course guide on: "{course.topic}" for a "{course.target_audience}" audience.
        
        Structure the course into exactly 3 logical modules with titles, content, YouTube video recommendations, image suggestions, related website links, and diagram recommendations.
        
        Format guidelines:
        - Each module should have a clear, descriptive title
        - Write content like ChatGPT/Gemini: multiple short paragraphs (2-4 sentences)
        - Use • for bullet points
        - Use **bold text** for important terms and key concepts
        - Include a relevant YouTube search query for each module
        - Include an image search query for each module
        - Include 2-3 related website links (educational sites, documentation, tutorials)
        - Indicate if the topic needs a diagram/flowchart (true/false)
        - If needs_diagram is true, provide a diagram search query
        
        CRITICAL: Return ONLY raw JSON without markdown formatting (no ```json).
        
        Example structure:
        {{
            "modules": [
                {{
                    "title": "Introduction and Fundamentals",
                    "content": "Opening paragraph introducing the topic.\\n\\nKey concepts:\\n• **Concept 1:** Explanation\\n• **Concept 2:** Explanation\\n\\nParagraph summarizing importance.",
                    "youtube_query": "Introduction to [Topic] tutorial for beginners",
                    "image_query": "[Topic] fundamentals diagram",
                    "related_links": [
                        {{"title": "Official Documentation", "url": "https://example.com/docs"}},
                        {{"title": "Interactive Tutorial", "url": "https://example.com/tutorial"}},
                        {{"title": "Community Forum", "url": "https://example.com/forum"}}
                    ],
                    "needs_diagram": true,
                    "diagram_query": "[Topic] architecture flowchart"
                }},
                {{
                    "title": "Core Principles and Techniques",
                    "content": "Introduction to core concepts.\\n\\n1. First Principle\\n\\nDetailed explanation.\\n\\n2. Second Principle\\n\\nAnother explanation.",
                    "youtube_query": "[Topic] core principles explained",
                    "image_query": "[Topic] architecture diagram",
                    "related_links": [
                        {{"title": "Best Practices Guide", "url": "https://example.com/practices"}},
                        {{"title": "Video Course", "url": "https://example.com/course"}}
                    ],
                    "needs_diagram": true,
                    "diagram_query": "[Topic] workflow diagram"
                }},
                {{
                    "title": "Advanced Topics and Best Practices",
                    "content": "Introduction to advanced material.\\n\\nBest practices:\\n• **Practice 1:** Details\\n• **Practice 2:** Details\\n\\nClosing thoughts.",
                    "youtube_query": "Advanced [Topic] techniques",
                    "image_query": "[Topic] best practices infographic",
                    "related_links": [
                        {{"title": "Advanced Guide", "url": "https://example.com/advanced"}},
                        {{"title": "Case Studies", "url": "https://example.com/cases"}}
                    ],
                    "needs_diagram": false,
                    "diagram_query": ""
                }}
            ]
        }}
        
        Create comprehensive content with specific YouTube, image search queries, related educational links, and diagram recommendations for each module.
        """

        try:
            response = model.generate_content(prompt)
        except Exception as api_error:
            error_msg = str(api_error)
            # Check if it's a rate limit error
            if 'quota' in error_msg.lower() or 'rate' in error_msg.lower():
                print(f"⚠️ Rate limit hit. Retrying in 35 seconds...")
                course.status = 'pending'
                course.save()
                # Retry the task after delay
                raise self.retry(exc=api_error, countdown=35)
            else:
                raise api_error
        
        # Clean Response
        raw_text = response.text.replace("```json", "").replace("```", "").strip()
        
        print(f"AI Response (first 500 chars): {raw_text[:500]}")
        
        ai_data = json.loads(raw_text)
        modules_list = ai_data.get('modules', [])

        for index, item in enumerate(modules_list):
            # Generate YouTube and image URLs from search queries
            youtube_query = item.get('youtube_query', '')
            image_query = item.get('image_query', '')
            diagram_query = item.get('diagram_query', '')
            needs_diagram = item.get('needs_diagram', False)
            related_links = item.get('related_links', [])
            
            print(f"Module {index+1}: needs_diagram={needs_diagram}, related_links count={len(related_links)}")
            
            youtube_url = f"https://www.youtube.com/results?search_query={youtube_query.replace(' ', '+')}" if youtube_query else None
            image_url = f"https://unsplash.com/s/photos/{image_query.replace(' ', '-')}" if image_query else None
            diagram_url = f"https://www.google.com/search?tbm=isch&q={diagram_query.replace(' ', '+')}" if diagram_query and needs_diagram else None
            
            Module.objects.create(
                course=course,
                title=item.get('title', 'Untitled Module'),
                content=item.get('content', ''),
                order=index + 1,
                youtube_url=youtube_url,
                image_url=image_url,
                related_links=related_links,
                diagram_url=diagram_url,
                needs_diagram=needs_diagram
            )

        course.status = 'completed'
        course.save()
        return f"Course '{course.topic}' generated successfully!"

    except Exception as e:
        print(f"Error generating course: {e}")
        course.status = 'failed'
        course.save()
        return f"Error: {str(e)}"