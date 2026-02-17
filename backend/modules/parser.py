import os
from PyPDF2 import PdfReader
from database import supabase
from modules.gemini_client import get_gemini_model

model = get_gemini_model()

def extract_text_from_pdf(pdf_path):
    reader = PdfReader(pdf_path)
    text = ""
    for page in reader.pages:
        page_text = page.extract_text() or ""
        text += page_text
    return text

async def parse_resume_with_ai(user_id, pdf_path):
    # 1. Get raw text
    raw_text = extract_text_from_pdf(pdf_path)
    
    # 2. Ask Gemini to structure the data
    prompt = f"""
    Extract the following from this resume text and return ONLY a JSON object:
    1. full_name
    2. skills (as a list of strings)
    3. total_experience_years (as an integer)
    
    Resume Text: {raw_text}
    """
    
    response = model.generate_content(prompt)
    import json
    raw = (getattr(response, "text", "") or "").strip()
    clean = raw.replace('```json', '').replace('```', '').strip()
    start = clean.find('{')
    end = clean.rfind('}')
    if start != -1 and end != -1 and end > start:
        clean = clean[start:end + 1]
    parsed_data = json.loads(clean)

    # 3. Save to Supabase
    data = {
        "user_id": user_id,
        "raw_text": raw_text,
        "skills": parsed_data['skills'],
        "experience_years": parsed_data['total_experience_years'],
        "full_name": parsed_data.get('full_name')
    }

    # Keep only one "current" resume per user. New upload replaces old resume.
    supabase.table("resumes").delete().eq("user_id", user_id).execute()
    result = supabase.table("resumes").insert(data).execute()
    return result.data
