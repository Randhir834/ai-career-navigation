from database import supabase

def get_user_profile(user_id):
    """Get user profile information"""
    try:
        profile = supabase.table("profiles").select("*").eq("user_id", user_id).execute()
        return profile.data[0] if profile.data else None
    except Exception as e:
        print(f"Error getting user profile: {e}")
        return None

def create_or_update_profile(user_id, name, email):
    """Create or update user profile"""
    try:
        existing = supabase.table("profiles").select("*").eq("user_id", user_id).execute()
        
        if existing.data:
            # Update existing profile
            supabase.table("profiles").update({
                "name": name,
                "email": email
            }).eq("user_id", user_id).execute()
        else:
            # Create new profile
            supabase.table("profiles").insert({
                "user_id": user_id,
                "name": name,
                "email": email
            }).execute()
        
        return True
    except Exception as e:
        print(f"Error creating/updating profile: {e}")
        return False

def get_user_progress(user_id):
    """Get user's career analysis history and progress"""
    try:
        analyses = supabase.table("career_analysis").select("*").eq("user_id", user_id).order("created_at", desc=True).execute()
        
        progress = []
        for analysis in analyses.data:
            progress.append({
                "target_role": analysis.get("target_role"),
                "readiness_score": analysis.get("readiness_score"),
                "missing_skills": analysis.get("missing_skills", []),
                "roadmap": analysis.get("roadmap"),
                "created_at": analysis.get("created_at")
            })
        
        return progress
    except Exception as e:
        print(f"Error getting user progress: {e}")
        return []
