"""
Comprehensive Career Database
Supports all major career paths across industries
"""

# Career categories with roles and required skills
CAREER_DATABASE = {
    # Technology & Software
    "Software Engineer": {
        "category": "Technology",
        "skills": ["Python", "JavaScript", "React", "Node.js", "SQL", "Git", "Docker", "AWS", "Testing", "Data Structures", "Algorithms", "System Design"]
    },
    "Data Scientist": {
        "category": "Technology",
        "skills": ["Python", "SQL", "Machine Learning", "Statistics", "Pandas", "NumPy", "Data Visualization", "Jupyter", "Deep Learning", "TensorFlow", "Scikit-learn", "R"]
    },
    "Frontend Developer": {
        "category": "Technology",
        "skills": ["HTML", "CSS", "JavaScript", "React", "TypeScript", "Tailwind CSS", "Git", "REST APIs", "State Management", "Responsive Design", "Webpack", "Next.js"]
    },
    "Backend Developer": {
        "category": "Technology",
        "skills": ["Python", "Node.js", "Java", "Go", "SQL", "NoSQL", "REST APIs", "Docker", "AWS", "Authentication", "Microservices", "Database Design", "Redis"]
    },
    "DevOps Engineer": {
        "category": "Technology",
        "skills": ["Docker", "Kubernetes", "AWS", "Azure", "CI/CD", "Linux", "Terraform", "Monitoring", "Networking", "Security", "Scripting", "Jenkins"]
    },
    "Full Stack Developer": {
        "category": "Technology",
        "skills": ["JavaScript", "React", "Node.js", "Python", "SQL", "MongoDB", "Docker", "Git", "REST APIs", "GraphQL", "AWS", "TypeScript"]
    },
    "Mobile App Developer": {
        "category": "Technology",
        "skills": ["Swift", "Kotlin", "React Native", "Flutter", "iOS", "Android", "Git", "REST APIs", "Firebase", "Mobile UI Design"]
    },
    "Cloud Architect": {
        "category": "Technology",
        "skills": ["AWS", "Azure", "GCP", "Cloud Security", "Infrastructure as Code", "Kubernetes", "Terraform", "Networking", "Cost Optimization", "Migration"]
    },
    "Cybersecurity Analyst": {
        "category": "Technology",
        "skills": ["Network Security", "Penetration Testing", "SIEM", "Vulnerability Assessment", "Incident Response", "Compliance", "Python", "Linux"]
    },
    "Machine Learning Engineer": {
        "category": "Technology",
        "skills": ["Python", "TensorFlow", "PyTorch", "MLOps", "Docker", "Kubernetes", "AWS", "Data Pipeline", "Feature Engineering"]
    },
    
    # Data & Analytics
    "Data Analyst": {
        "category": "Data",
        "skills": ["SQL", "Excel", "Python", "R", "Tableau", "Power BI", "Statistics", "Data Visualization", "A/B Testing", "Reporting"]
    },
    "Business Intelligence Analyst": {
        "category": "Data",
        "skills": ["SQL", "Tableau", "Power BI", "Data Modeling", "ETL", "Excel", "Statistics", "Business Analysis", "Reporting"]
    },
    "Data Engineer": {
        "category": "Data",
        "skills": ["Python", "SQL", "Spark", "Hadoop", "Kafka", "Airflow", "AWS", "Docker", "Data Pipeline", "ETL", "Big Data"]
    },
    
    # Design & Creative
    "UX Designer": {
        "category": "Design",
        "skills": ["User Research", "Wireframing", "Prototyping", "Figma", "Sketch", "Usability Testing", "Design Systems", "Information Architecture"]
    },
    "UI Designer": {
        "category": "Design",
        "skills": ["Visual Design", "Figma", "Sketch", "Adobe XD", "Typography", "Color Theory", "Design Systems", "Responsive Design"]
    },
    "Product Designer": {
        "category": "Design",
        "skills": ["UX Design", "UI Design", "User Research", "Prototyping", "Figma", "Design Strategy", "Product Thinking"]
    },
    "Graphic Designer": {
        "category": "Design",
        "skills": ["Adobe Photoshop", "Adobe Illustrator", "InDesign", "Typography", "Layout Design", "Color Theory", "Branding"]
    },
    "Motion Designer": {
        "category": "Design",
        "skills": ["After Effects", "Cinema 4D", "Animation", "Video Editing", "Storyboarding", "Visual Effects"]
    },
    
    # Product & Project Management
    "Product Manager": {
        "category": "Product",
        "skills": ["Product Strategy", "User Research", "Agile", "Roadmapping", "Data Analysis", "Stakeholder Management", "Prioritization"]
    },
    "Project Manager": {
        "category": "Product",
        "skills": ["Project Planning", "Agile", "Scrum", "Risk Management", "Communication", "Budgeting", "Team Leadership"]
    },
    "Scrum Master": {
        "category": "Product",
        "skills": ["Scrum", "Agile", "Facilitation", "Coaching", "JIRA", "Confluence", "Team Dynamics"]
    },
    "Program Manager": {
        "category": "Product",
        "skills": ["Program Strategy", "Cross-functional Leadership", "Stakeholder Management", "Budgeting", "Risk Management"]
    },
    
    # Marketing & Growth
    "Digital Marketing Manager": {
        "category": "Marketing",
        "skills": ["SEO", "SEM", "Social Media", "Content Strategy", "Google Analytics", "Email Marketing", "Marketing Automation"]
    },
    "Content Marketing Manager": {
        "category": "Marketing",
        "skills": ["Content Strategy", "Copywriting", "SEO", "Editorial Planning", "Analytics", "Social Media", "Brand Voice"]
    },
    "SEO Specialist": {
        "category": "Marketing",
        "skills": ["SEO", "Keyword Research", "Google Analytics", "Technical SEO", "Content Optimization", "Link Building"]
    },
    "Social Media Manager": {
        "category": "Marketing",
        "skills": ["Social Media Strategy", "Content Creation", "Community Management", "Analytics", "Paid Social", "Copywriting"]
    },
    "Growth Marketing Manager": {
        "category": "Marketing",
        "skills": ["Growth Strategy", "A/B Testing", "Data Analysis", "Funnel Optimization", "Acquisition", "Retention"]
    },
    "Brand Manager": {
        "category": "Marketing",
        "skills": ["Brand Strategy", "Market Research", "Campaign Management", "Creative Direction", "Analytics", "Budgeting"]
    },
    
    # Sales & Business Development
    "Sales Representative": {
        "category": "Sales",
        "skills": ["Prospecting", "Cold Calling", "CRM", "Negotiation", "Presentation", "Relationship Building", "Closing"]
    },
    "Account Executive": {
        "category": "Sales",
        "skills": ["B2B Sales", "Pipeline Management", "CRM", "Negotiation", "Solution Selling", "Forecasting"]
    },
    "Business Development Manager": {
        "category": "Sales",
        "skills": ["Strategic Partnerships", "Lead Generation", "Market Research", "Negotiation", "CRM", "Presentation"]
    },
    "Sales Operations Analyst": {
        "category": "Sales",
        "skills": ["CRM", "Sales Analytics", "Process Improvement", "Excel", "Salesforce", "Reporting", "Forecasting"]
    },
    "Customer Success Manager": {
        "category": "Sales",
        "skills": ["Client Relationship", "Retention", "Onboarding", "CRM", "Problem Solving", "Upselling"]
    },
    
    # Finance & Accounting
    "Financial Analyst": {
        "category": "Finance",
        "skills": ["Financial Modeling", "Excel", "Accounting", "Valuation", "Data Analysis", "Forecasting", "Reporting"]
    },
    "Accountant": {
        "category": "Finance",
        "skills": ["GAAP", "QuickBooks", "Excel", "Tax Preparation", "Auditing", "Financial Statements", "ERP"]
    },
    "Investment Analyst": {
        "category": "Finance",
        "skills": ["Financial Modeling", "Valuation", "Excel", "Bloomberg", "Research", "Portfolio Analysis"]
    },
    "Risk Analyst": {
        "category": "Finance",
        "skills": ["Risk Assessment", "Financial Modeling", "Statistics", "Compliance", "Data Analysis", "Reporting"]
    },
    "Controller": {
        "category": "Finance",
        "skills": ["Financial Reporting", "GAAP", "ERP", "Team Management", "Budgeting", "Auditing"]
    },
    
    # Human Resources
    "HR Generalist": {
        "category": "HR",
        "skills": ["Recruiting", "Employee Relations", "HRIS", "Policy Development", "Compliance", "Benefits Administration"]
    },
    "Recruiter": {
        "category": "HR",
        "skills": ["Sourcing", "Interviewing", "ATS", "Employer Branding", "Negotiation", "Relationship Building"]
    },
    "Talent Acquisition Manager": {
        "category": "HR",
        "skills": ["Recruiting Strategy", "Pipeline Building", "ATS", "Employer Branding", "Analytics", "Team Management"]
    },
    "HR Business Partner": {
        "category": "HR",
        "skills": ["Strategic HR", "Employee Relations", "Organizational Development", "Change Management", "Analytics"]
    },
    "Compensation Analyst": {
        "category": "HR",
        "skills": ["Compensation Strategy", "Market Analysis", "Excel", "HRIS", "Benchmarking", "Data Analysis"]
    },
    
    # Operations & Supply Chain
    "Operations Manager": {
        "category": "Operations",
        "skills": ["Process Improvement", "Team Management", "Budgeting", "Supply Chain", "KPIs", "Project Management"]
    },
    "Supply Chain Analyst": {
        "category": "Operations",
        "skills": ["Supply Chain", "Excel", "ERP", "Data Analysis", "Forecasting", "Procurement", "Logistics"]
    },
    "Logistics Coordinator": {
        "category": "Operations",
        "skills": ["Logistics", "Transportation", "Inventory", "ERP", "Documentation", "Vendor Management"]
    },
    "Procurement Specialist": {
        "category": "Operations",
        "skills": ["Sourcing", "Negotiation", "Contract Management", "Supplier Relations", "ERP", "Cost Analysis"]
    },
    "Quality Assurance Analyst": {
        "category": "Operations",
        "skills": ["Quality Control", "Testing", "Process Documentation", "Six Sigma", "Data Analysis", "Auditing"]
    },
    
    # Healthcare
    "Registered Nurse": {
        "category": "Healthcare",
        "skills": ["Patient Care", "Medication Administration", "Clinical Documentation", "EMR", "Vital Signs", "CPR"]
    },
    "Medical Assistant": {
        "category": "Healthcare",
        "skills": ["Patient Intake", "Vital Signs", "EMR", "Phlebotomy", "Scheduling", "Clinical Procedures"]
    },
    "Healthcare Administrator": {
        "category": "Healthcare",
        "skills": ["Healthcare Operations", "Compliance", "EMR", "Budgeting", "Staff Management", "HIPAA"]
    },
    "Clinical Research Coordinator": {
        "category": "Healthcare",
        "skills": ["Clinical Trials", "Regulatory Compliance", "Data Collection", "Patient Recruitment", "GCP"]
    },
    "Medical Coder": {
        "category": "Healthcare",
        "skills": ["ICD-10", "CPT", "Medical Terminology", "EMR", "Billing", "Compliance"]
    },
    
    # Engineering (Non-Software)
    "Mechanical Engineer": {
        "category": "Engineering",
        "skills": ["CAD", "SolidWorks", "Thermodynamics", "Fluid Mechanics", "Material Science", "FEA", "GD&T"]
    },
    "Electrical Engineer": {
        "category": "Engineering",
        "skills": ["Circuit Design", "PCB", "MATLAB", "Power Systems", "Signal Processing", "Embedded Systems"]
    },
    "Civil Engineer": {
        "category": "Engineering",
        "skills": ["AutoCAD", "Structural Analysis", "Construction", "Project Management", "Surveying", "Building Codes"]
    },
    "Industrial Engineer": {
        "category": "Engineering",
        "skills": ["Process Optimization", "Lean Six Sigma", "Simulation", "Ergonomics", "Supply Chain", "Quality"]
    },
    
    # Writing & Content
    "Technical Writer": {
        "category": "Content",
        "skills": ["Technical Documentation", "Markdown", "API Documentation", "Style Guides", "Research", "Editing"]
    },
    "Copywriter": {
        "category": "Content",
        "skills": ["Copywriting", "Brand Voice", "SEO", "Content Strategy", "Editing", "Storytelling"]
    },
    "Content Strategist": {
        "category": "Content",
        "skills": ["Content Strategy", "Editorial Planning", "SEO", "Analytics", "User Research", "Content Audits"]
    },
    "Editor": {
        "category": "Content",
        "skills": ["Editing", "Proofreading", "Style Guides", "Project Management", "Content Strategy", "Publishing"]
    },
    
    # Education
    "Teacher": {
        "category": "Education",
        "skills": ["Curriculum Development", "Classroom Management", "Assessment", "Differentiation", "Technology Integration"]
    },
    "Instructional Designer": {
        "category": "Education",
        "skills": ["Learning Theory", "E-learning", "LMS", "Curriculum Design", "Assessment", "Multimedia"]
    },
    "Corporate Trainer": {
        "category": "Education",
        "skills": ["Training Delivery", "Adult Learning", "Curriculum Design", "Presentation", "Assessment", "LMS"]
    },
    
    # Legal
    "Paralegal": {
        "category": "Legal",
        "skills": ["Legal Research", "Document Drafting", "Case Management", "Compliance", "Discovery", "Legal Software"]
    },
    "Legal Assistant": {
        "category": "Legal",
        "skills": ["Administrative Support", "Document Management", "Scheduling", "Client Communication", "Legal Software"]
    },
    "Compliance Officer": {
        "category": "Legal",
        "skills": ["Regulatory Compliance", "Risk Assessment", "Policy Development", "Auditing", "Reporting", "Legal Research"]
    },
    
    # Customer Service
    "Customer Service Representative": {
        "category": "Customer Service",
        "skills": ["Communication", "Problem Solving", "CRM", "Conflict Resolution", "Multitasking", "Product Knowledge"]
    },
    "Technical Support Specialist": {
        "category": "Customer Service",
        "skills": ["Technical Troubleshooting", "Customer Service", "Documentation", "Ticketing Systems", "Communication"]
    },
    
    # Research & Science
    "Research Scientist": {
        "category": "Research",
        "skills": ["Research Methods", "Data Analysis", "Statistics", "Technical Writing", "Lab Techniques", "Grant Writing"]
    },
    "Lab Technician": {
        "category": "Research",
        "skills": ["Lab Techniques", "Equipment Maintenance", "Data Recording", "Safety Protocols", "Sample Prep"]
    },
    "Market Research Analyst": {
        "category": "Research",
        "skills": ["Survey Design", "Data Analysis", "Statistics", "Consumer Behavior", "Reporting", "SPSS"]
    },
}


def get_all_careers():
    """Get all career names"""
    return list(CAREER_DATABASE.keys())


def get_careers_by_category(category: str):
    """Get all careers in a specific category"""
    return [
        career for career, data in CAREER_DATABASE.items()
        if data["category"] == category
    ]


def get_all_categories():
    """Get all unique career categories"""
    return sorted(set(data["category"] for data in CAREER_DATABASE.values()))


def get_required_skills(job_role: str):
    """Get the required skills for a given job role"""
    career_data = CAREER_DATABASE.get(job_role)
    if career_data:
        return career_data["skills"]
    return []


def search_careers(query: str):
    """Search careers by name or category"""
    query = query.lower()
    results = []
    for career, data in CAREER_DATABASE.items():
        if query in career.lower() or query in data["category"].lower():
            results.append({
                "name": career,
                "category": data["category"],
                "skills": data["skills"]
            })
    return results
