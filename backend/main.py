from fastapi import FastAPI, Depends, UploadFile, File, HTTPException, Form
from fastapi.middleware.cors import CORSMiddleware
from database import get_db, supabase
from modules.parser import parse_resume_with_ai
from modules.analyzer import calculate_readiness, get_required_skills
from modules.roadmap import generate_career_roadmap
from modules.community import get_trending_skills, get_active_users_learning, get_popular_roles
from modules.profile import get_user_profile, create_or_update_profile, get_user_progress
from passlib.context import CryptContext
from postgrest.exceptions import APIError
import google.generativeai as genai
from google.oauth2 import id_token as google_id_token
from google.auth.transport import requests as google_auth_requests
import shutil
import os
import tempfile
import time

app = FastAPI()

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "http://localhost:3001",
        "http://127.0.0.1:3001",
    ],  # Next.js frontend
    allow_origin_regex=r"^https?://(localhost|127\.0\.0\.1)(:3000|:3001)?$",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
async def root():
    return {"message": "AI Career Navigator API is running"}

@app.get("/health")
async def health_check():
    return {"status": "healthy"}

@app.get("/test-gemini")
async def test_gemini():
    try:
        genai.configure(api_key=os.getenv("GEMINI_API_KEY"))
        preferred_model = os.getenv("GEMINI_MODEL")

        # List available models for this API key (best way to confirm connectivity)
        models = list(genai.list_models())
        model_names = [m.name for m in models]

        # Try preferred model first (if set)
        if preferred_model:
            try:
                model = genai.GenerativeModel(preferred_model)
                resp = model.generate_content("Reply with exactly: OK")
                return {
                    "status": "success",
                    "model": preferred_model,
                    "response": getattr(resp, "text", None),
                    "available_models": model_names[:25],
                }
            except Exception:
                pass

        # Otherwise: pick the first model that supports generateContent
        for m in models:
            supported = getattr(m, "supported_generation_methods", []) or []
            if "generateContent" in supported:
                model = genai.GenerativeModel(m.name)
                resp = model.generate_content("Reply with exactly: OK")
                return {
                    "status": "success",
                    "model": m.name,
                    "response": getattr(resp, "text", None),
                    "available_models": model_names[:25],
                }

        return {
            "status": "error",
            "message": "No available models support generateContent for this key",
            "available_models": model_names[:25],
        }
    except Exception as e:
        return {"status": "error", "message": str(e)}

@app.get("/test-db")
async def test_connection(db=Depends(get_db)):
    try:
        # Simple health check query
        response = db.table("profiles").select("*").limit(1).execute()
        return {"status": "success", "data": response.data}
    except Exception as e:
        return {"status": "error", "message": str(e)}

@app.post("/upload-resume/{user_id}")
async def upload_resume(user_id: str, file: UploadFile = File(...)):
    filename = file.filename or "resume.pdf"
    content_type = (file.content_type or "").lower()

    # This backend currently supports PDF parsing only.
    if not filename.lower().endswith(".pdf"):
        raise HTTPException(status_code=400, detail="Only PDF files are supported")
    if content_type and content_type not in ("application/pdf", "application/x-pdf"):
        raise HTTPException(status_code=400, detail="Invalid content type. Please upload a PDF")

    temp_path = None
    try:
        with tempfile.NamedTemporaryFile(delete=False, suffix=".pdf") as tmp:
            temp_path = tmp.name
            shutil.copyfileobj(file.file, tmp)

        result = await parse_resume_with_ai(user_id, temp_path)
        return {"message": "Resume parsed and saved!", "data": result}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/auth/google")
async def auth_google(payload: dict):
    try:
        credential = payload.get("credential") or payload.get("id_token")
        if not credential:
            raise HTTPException(status_code=400, detail="Missing credential")

        client_id = os.getenv("GOOGLE_CLIENT_ID")
        if not client_id:
            raise HTTPException(status_code=500, detail="GOOGLE_CLIENT_ID is not configured")

        try:
            idinfo = google_id_token.verify_oauth2_token(
                credential,
                google_auth_requests.Request(),
                client_id,
            )
        except Exception:
            raise HTTPException(status_code=401, detail="Invalid Google credential")

        email = (idinfo.get("email") or "").strip().lower()
        name = idinfo.get("name") or idinfo.get("given_name")
        if not email:
            raise HTTPException(status_code=400, detail="Google account has no email")

        existing = supabase.table("profiles").select("user_id,email,name").ilike("email", email).limit(1).execute()
        if existing.data:
            row = existing.data[0]
            return {
                "message": "Login successful",
                "user_id": row.get("user_id"),
                "email": row.get("email") or email,
                "name": row.get("name") or name,
                "provider": "google",
            }

        user_id = f"google_{int(time.time() * 1000)}"
        supabase.table("profiles").insert({
            "user_id": user_id,
            "name": name,
            "email": email,
        }).execute()

        return {
            "message": "Login successful",
            "user_id": user_id,
            "email": email,
            "name": name,
            "provider": "google",
        }
    except HTTPException:
        raise
    except APIError as e:
        msg = str(e)
        if "idx_profiles_email_unique" in msg or "duplicate key value" in msg or "unique constraint" in msg:
            existing = supabase.table("profiles").select("user_id,email,name").ilike("email", email).limit(1).execute()
            if existing.data:
                row = existing.data[0]
                return {
                    "message": "Login successful",
                    "user_id": row.get("user_id"),
                    "email": row.get("email") or email,
                    "name": row.get("name") or name,
                    "provider": "google",
                }
        raise HTTPException(status_code=500, detail=msg)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/resume/latest/{user_id}")
async def get_latest_resume(user_id: str, db=Depends(get_db)):
    try:
        resume_data = (
            db.table("resumes")
            .select("*")
            .eq("user_id", user_id)
            .order("created_at", desc=True)
            .limit(1)
            .execute()
        )

        if not resume_data.data:
            raise HTTPException(status_code=404, detail="No resume found for this user")

        return {"message": "Resume found", "data": resume_data.data[0]}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/analyze-career/{user_id}")
async def analyze_career_path(user_id: str, target_role: str, db=Depends(get_db)):
    """
    Complete career analysis workflow:
    1. Get user's resume data from database
    2. Calculate skill gaps for target role
    3. Generate personalized roadmap
    """
    try:
        # 1. Get user's resume data
        resume_data = (
            db.table("resumes")
            .select("*")
            .eq("user_id", user_id)
            .order("created_at", desc=True)
            .limit(1)
            .execute()
        )
        
        if not resume_data.data:
            return {"error": "No resume found for this user"}
        
        user_skills = resume_data.data[0]["skills"]
        
        # 2. Calculate skill gaps
        required_skills = get_required_skills(target_role)
        readiness_score, missing_skills = calculate_readiness(user_skills, required_skills)
        
        # 3. Generate roadmap if there are missing skills
        roadmap = None
        if missing_skills:
            roadmap = await generate_career_roadmap(target_role, missing_skills)
        
        # 4. Save analysis to database
        analysis_data = {
            "user_id": user_id,
            "target_role": target_role,
            "readiness_score": readiness_score,
            "missing_skills": missing_skills,
            "roadmap": roadmap
        }
        
        db.table("career_analysis").insert(analysis_data).execute()
        
        return {
            "message": "Career analysis completed!",
            "data": {
                "user_skills": user_skills,
                "target_role": target_role,
                "readiness_score": readiness_score,
                "missing_skills": missing_skills,
                "roadmap": roadmap
            }
        }
        
    except Exception as e:
        return {"error": str(e)}

@app.get("/job-roles")
async def get_available_roles():
    """Get list of available job roles for analysis with categories"""
    from modules.careers import CAREER_DATABASE
    roles = []
    for career, data in CAREER_DATABASE.items():
        roles.append({
            "name": career,
            "category": data["category"],
            "skills_count": len(data["skills"])
        })
    return {"roles": roles, "total": len(roles)}


@app.get("/job-roles/search")
async def search_job_roles(query: str = ""):
    """Search job roles by name or category"""
    from modules.careers import search_careers
    results = search_careers(query)
    return {"results": results, "count": len(results)}


@app.get("/job-roles/categories")
async def get_job_categories():
    """Get all job role categories"""
    from modules.careers import get_all_categories, get_careers_by_category
    categories = []
    for category in get_all_categories():
        careers = get_careers_by_category(category)
        categories.append({
            "name": category,
            "count": len(careers),
            "careers": careers
        })
    return {"categories": categories}


@app.get("/job-roles/category/{category}")
async def get_roles_by_category(category: str):
    """Get job roles for a specific category"""
    from modules.careers import get_careers_by_category, CAREER_DATABASE
    careers = get_careers_by_category(category)
    results = []
    for career in careers:
        results.append({
            "name": career,
            "skills": CAREER_DATABASE[career]["skills"],
            "skills_count": len(CAREER_DATABASE[career]["skills"])
        })
    return {"category": category, "roles": results, "count": len(results)}

@app.get("/community/trending-skills")
async def trending_skills():
    """Get most popular skills across all users"""
    return {"skills": get_trending_skills()}

@app.get("/community/active-learning")
async def active_learning():
    """Get what users are currently learning"""
    return {"active_users": get_active_users_learning()}

@app.get("/community/popular-roles")
async def popular_roles():
    """Get most popular target roles"""
    return {"roles": get_popular_roles()}

@app.post("/register")
async def register_user(user_data: dict):
    """Register a new user"""
    try:
        name = user_data.get("name")
        email = user_data.get("email")
        password = user_data.get("password")
        user_id = user_data.get("user_id") or f"user_{int(time.time() * 1000)}"
        
        if not name or not email or not password:
            raise HTTPException(status_code=400, detail="Missing required fields")

        email = (email or "").strip().lower()
        if not email:
            raise HTTPException(status_code=400, detail="Missing required fields")

        if len((password or "").encode("utf-8")) > 72:
            raise HTTPException(
                status_code=400,
                detail="Password must be 72 bytes or fewer",
            )
        
        # Check if user already exists by email (case-insensitive)
        existing = supabase.table("profiles").select("user_id").ilike("email", email).limit(1).execute()
        if existing.data:
            return {"message": "User already exists", "user_id": existing.data[0].get("user_id")}

        password_hash = pwd_context.hash(password)
        
        # Create new user profile
        try:
            supabase.table("profiles").insert({
                "user_id": user_id,
                "name": name,
                "email": email,
                "password_hash": password_hash,
            }).execute()
        except APIError as e:
            msg = str(e)
            if "password_hash" in msg and "PGRST204" in msg:
                raise HTTPException(
                    status_code=500,
                    detail=(
                        "Database schema is missing 'password_hash' on public.profiles. "
                        "Run the migration SQL to add the column and unique email index, then reset the PostgREST schema cache in Supabase (Settings → API → Reset schema cache)."
                    ),
                )
            if "idx_profiles_email_unique" in msg or "duplicate key value" in msg or "unique constraint" in msg:
                raise HTTPException(status_code=409, detail="User with this email already exists")
            raise
        
        return {"message": "User registered successfully", "user_id": user_id}
    except HTTPException:
        raise
    except APIError as e:
        msg = str(e)
        if "PGRST204" in msg and "profiles" in msg:
            raise HTTPException(
                status_code=500,
                detail=(
                    "Supabase/PostgREST schema cache appears out of date or profiles table schema is missing required columns. "
                    "Please run the provided migration SQL and reset the PostgREST schema cache in Supabase."
                ),
            )
        raise HTTPException(status_code=500, detail=msg)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/login")
async def login_user(user_data: dict):
    """Login a user by email and password"""
    try:
        email = (user_data.get("email") or "").strip().lower()
        password = user_data.get("password")

        if not email or not password:
            raise HTTPException(status_code=400, detail="Missing required fields")

        profile = supabase.table("profiles").select("user_id,email,name,password_hash").ilike("email", email).limit(1).execute()
        if not profile.data:
            raise HTTPException(status_code=401, detail="Invalid email or password")

        row = profile.data[0]
        stored_hash = row.get("password_hash")
        if not stored_hash or not pwd_context.verify(password, stored_hash):
            raise HTTPException(status_code=401, detail="Invalid email or password")

        return {
            "message": "Login successful",
            "user_id": row.get("user_id"),
            "email": row.get("email"),
            "name": row.get("name"),
        }
    except HTTPException:
        raise
    except APIError as e:
        msg = str(e)
        if "password_hash" in msg and "PGRST204" in msg:
            raise HTTPException(
                status_code=500,
                detail=(
                    "Database schema is missing 'password_hash' on public.profiles. "
                    "Run the migration SQL to add the column, then reset the PostgREST schema cache in Supabase (Settings → API → Reset schema cache)."
                ),
            )
        raise HTTPException(status_code=500, detail=msg)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/profile/{user_id}")
async def get_profile(user_id: str):
    """Get user profile"""
    profile = get_user_profile(user_id)
    if not profile:
        return {"error": "Profile not found"}
    return profile

@app.post("/profile/{user_id}")
async def update_profile(user_id: str, name: str, email: str):
    """Create or update user profile"""
    success = create_or_update_profile(user_id, name, email)
    if success:
        return {"message": "Profile updated successfully"}
    return {"error": "Failed to update profile"}

@app.get("/profile/{user_id}/progress")
async def get_progress(user_id: str):
    """Get user's career analysis history and progress"""
    return {"progress": get_user_progress(user_id)}