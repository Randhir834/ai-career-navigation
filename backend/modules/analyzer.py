from .careers import get_required_skills, CAREER_DATABASE

def calculate_readiness(user_skills, required_skills):
    """
    Calculate readiness score and identify missing skills
    
    Args:
        user_skills: List of skills user has (e.g., ["Python", "SQL", "React"])
        required_skills: List of skills required for the role (e.g., ["Python", "SQL", "Docker", "AWS", "Kubernetes"])
    
    Returns:
        tuple: (readiness_score, missing_skills)
            readiness_score: Percentage of skills the user has (0-100)
            missing_skills: List of skills the user needs to learn
    """
    intersection = set(user_skills).intersection(set(required_skills))
    score = (len(intersection) / len(required_skills)) * 100
    missing = list(set(required_skills) - set(user_skills))
    
    return round(score), missing


# Keep legacy import for backward compatibility
JOB_SKILLS_DATABASE = {career: data["skills"] for career, data in CAREER_DATABASE.items()}
