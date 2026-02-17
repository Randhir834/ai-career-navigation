import os
import json
from modules.gemini_client import get_gemini_model

model = get_gemini_model()

async def generate_career_roadmap(target_role, missing_skills):
    """
    Generate a career roadmap using Gemini AI based on missing skills
    
    Args:
        target_role: The job role the user wants to achieve
        missing_skills: List of skills the user needs to learn
    
    Returns:
        dict: Structured JSON roadmap with weekly learning plan
    """
    prompt = f"""
    You are an expert Career Coach. A student wants to become a {target_role}.
    They are missing these specific skills: {", ".join(missing_skills)}.
    
    Generate a 4-week intensive learning roadmap to bridge this gap.
    For each week, provide:
    1. A 'Goal' for the week.
    2. 3 specific 'Topics' to study.
    3. 1 small 'Mini-Project' to practice those skills.
    4. 2-3 'Free Resources' (online courses, tutorials, documentation links) for learning these topics.

    Return the result ONLY as a JSON object with this structure:
    {{
      "target_role": "{target_role}",
      "weeks": [
        {{
          "week": 1,
          "goal": "string",
          "topics": ["topic1", "topic2", "topic3"],
          "mini_project": "string",
          "free_resources": ["resource1", "resource2"]
        }}
      ]
    }}
    """
    
    response = model.generate_content(prompt)
    # Clean the response and parse it
    clean_json = response.text.replace('```json', '').replace('```', '')
    return json.loads(clean_json)
