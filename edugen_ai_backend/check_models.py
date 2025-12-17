# check_models.py
import google.generativeai as genai
import os
from dotenv import load_dotenv

load_dotenv()

api_key = os.getenv("GOOGLE_API_KEY")

if not api_key:
    print("❌ Error: No API Key found in .env file")
else:
    print(f"✅ Found API Key: {api_key[:10]}...")
    genai.configure(api_key=api_key)

    print("\n🔍 Checking available models for this key...")
    try:
        available_models = []
        for m in genai.list_models():
            if 'generateContent' in m.supported_generation_methods:
                print(f" - {m.name}")
                available_models.append(m.name)
        
        if not available_models:
            print("\n⚠️ No models found! Your API Key might be invalid or restricted.")
    except Exception as e:
        print(f"\n❌ Error contacting Google: {e}")