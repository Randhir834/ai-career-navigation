from database import supabase

def get_trending_skills():
    """Get most popular skills across all users"""
    try:
        # Get all resumes and aggregate skills
        resumes = supabase.table("resumes").select("skills").execute()
        
        skill_counts = {}
        for resume in resumes.data:
            for skill in resume.get("skills", []):
                skill_counts[skill] = skill_counts.get(skill, 0) + 1
        
        # Sort by count and return top 10
        trending = sorted(skill_counts.items(), key=lambda x: x[1], reverse=True)[:10]
        return [{"skill": skill, "count": count} for skill, count in trending]
    except Exception as e:
        print(f"Error getting trending skills: {e}")
        return []

def get_active_users_learning():
    """Get what users are currently learning"""
    try:
        # Get recent career analyses
        analyses = supabase.table("career_analysis").select("*").order("created_at", desc=True).limit(20).execute()
        
        active_learning = []
        for analysis in analyses.data:
            if analysis.get("roadmap"):
                active_learning.append({
                    "target_role": analysis.get("target_role"),
                    "missing_skills": analysis.get("missing_skills", [])[:3],  # Show top 3 skills
                    "readiness_score": analysis.get("readiness_score", 0),
                    "created_at": analysis.get("created_at")
                })
        
        return active_learning
    except Exception as e:
        print(f"Error getting active users: {e}")
        return []

def get_popular_roles():
    """Get most popular target roles"""
    try:
        analyses = supabase.table("career_analysis").select("target_role").execute()
        
        role_counts = {}
        for analysis in analyses.data:
            role = analysis.get("target_role")
            if role:
                role_counts[role] = role_counts.get(role, 0) + 1
        
        popular = sorted(role_counts.items(), key=lambda x: x[1], reverse=True)
        return [{"role": role, "count": count} for role, count in popular]
    except Exception as e:
        print(f"Error getting popular roles: {e}")
        return []
