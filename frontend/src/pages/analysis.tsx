import { useState, useEffect } from 'react'
import api from '../services/api'
import jsPDF from 'jspdf'

interface CareerRole {
  name: string
  category: string
  skills_count: number
}

export default function Analysis() {
  const [jobRoles, setJobRoles] = useState<CareerRole[]>([])
  const [filteredRoles, setFilteredRoles] = useState<CareerRole[]>([])
  const [categories, setCategories] = useState<string[]>([])
  const [selectedRole, setSelectedRole] = useState<string>('')
  const [selectedCategory, setSelectedCategory] = useState<string>('All')
  const [searchQuery, setSearchQuery] = useState<string>('')
  const [analyzing, setAnalyzing] = useState(false)
  const [result, setResult] = useState<any>(null)
  const [error, setError] = useState<string | null>(null)
  const [isGuest, setIsGuest] = useState(false)
  const [hasResume, setHasResume] = useState<boolean | null>(null)

  useEffect(() => {
    const userId = localStorage.getItem('user_id')
    setIsGuest(!userId)

    if (!userId) {
      setError('Please sign up to access detailed career analysis')
      setHasResume(false)
    }

    const checkResume = async () => {
      if (!userId) return
      try {
        await api.getLatestResume(userId)
        setHasResume(true)
      } catch (e: any) {
        setHasResume(false)
        const msg = (e?.message || '').toLowerCase()
        if (msg.includes('no resume found')) {
          setError('Please upload your resume first')
        } else {
          setError(e?.message || 'Failed to check resume')
        }
      }
    }

    checkResume()

    // Load available job roles with categories
    const loadJobRoles = async () => {
      try {
        const response: { roles: CareerRole[] } = await api.getJobRoles()
        setJobRoles(response.roles)
        setFilteredRoles(response.roles)
        
        // Extract unique categories
        const uniqueCategories = Array.from(new Set(response.roles.map(r => r.category)))
        setCategories(['All', ...uniqueCategories.sort()])
      } catch (err) {
        console.error('Failed to load job roles:', err)
      }
    }
    loadJobRoles()
  }, [])

  // Filter roles when category or search changes
  useEffect(() => {
    let filtered = jobRoles

    // Filter by category
    if (selectedCategory !== 'All') {
      filtered = filtered.filter(role => role.category === selectedCategory)
    }

    // Filter by search query
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase()
      filtered = filtered.filter(role => 
        role.name.toLowerCase().includes(query) ||
        role.category.toLowerCase().includes(query)
      )
    }

    setFilteredRoles(filtered)
  }, [selectedCategory, searchQuery, jobRoles])

  const handleAnalysis = async () => {
    if (!selectedRole) return

    setAnalyzing(true)
    setError(null)
    
    try {
      const userId = localStorage.getItem('user_id')
      if (!userId) {
        throw new Error('Please sign up to access detailed career analysis')
      }

      if (hasResume === false) {
        throw new Error('Please upload your resume first')
      }

      const response = await api.analyzeCareer(userId, selectedRole)
      setResult(response)
      console.log('Analysis successful:', response)
    } catch (err: any) {
      setError(err.message || 'Analysis failed')
    } finally {
      setAnalyzing(false)
    }
  }

  const downloadRoadmapPDF = (data: any) => {
    const doc = new jsPDF()
    
    // Title
    doc.setFontSize(20)
    doc.text('Career Learning Roadmap', 105, 20, { align: 'center' })
    
    // Target role
    doc.setFontSize(16)
    doc.text(`Target Role: ${data.target_role}`, 20, 35)
    
    // Readiness score
    doc.setFontSize(12)
    doc.text(`Readiness Score: ${data.readiness_score}%`, 20, 45)
    
    // Your skills
    doc.setFontSize(14)
    doc.text('Your Skills:', 20, 55)
    doc.setFontSize(10)
    doc.text(data.user_skills.join(', '), 20, 62)
    
    // Missing skills
    doc.setFontSize(14)
    doc.text('Skills to Learn:', 20, 72)
    doc.setFontSize(10)
    doc.text(data.missing_skills.join(', '), 20, 79)
    
    // Roadmap
    if (data.roadmap && data.roadmap.weeks) {
      doc.setFontSize(14)
      doc.text('4-Week Learning Roadmap:', 20, 89)
      
      let yPosition = 96
      data.roadmap.weeks.forEach((week: any) => {
        doc.setFontSize(12)
        doc.text(`Week ${week.week}: ${week.goal}`, 20, yPosition)
        yPosition += 8
        
        doc.setFontSize(10)
        doc.text('Topics:', 25, yPosition)
        yPosition += 6
        week.topics.forEach((topic: string) => {
          doc.text(`- ${topic}`, 30, yPosition)
          yPosition += 5
        })
        
        yPosition += 4
        doc.text('Mini-Project:', 25, yPosition)
        yPosition += 6
        const projectLines = doc.splitTextToSize(week.mini_project, 150)
        projectLines.forEach((line: string) => {
          doc.text(line, 30, yPosition)
          yPosition += 5
        })
        
        yPosition += 4
        doc.text('Free Resources:', 25, yPosition)
        yPosition += 6
        if (week.free_resources && week.free_resources.length > 0) {
          week.free_resources.forEach((resource: string) => {
            const resourceLines = doc.splitTextToSize(`• ${resource}`, 150)
            resourceLines.forEach((line: string) => {
              doc.text(line, 30, yPosition)
              yPosition += 5
            })
          })
        }
        
        yPosition += 8
      })
    }
    
    // Save PDF
    doc.save(`${data.target_role.replace(/\s+/g, '_')}_Roadmap.pdf`)
  }

  const getCareerIcon = (roleName: string) => {
    const name = roleName.toLowerCase()
    if (name.includes('software engineer')) return <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
    if (name.includes('data scientist') || name.includes('data analyst')) return <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 8v8m-4-5v5m-4-2v2m-2 4h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
    if (name.includes('frontend')) return <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
    if (name.includes('backend')) return <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M5 12h14M5 12a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v4a2 2 0 01-2 2M5 12a2 2 0 00-2 2v4a2 2 0 002 2h14a2 2 0 002-2v-4a2 2 0 00-2-2m-2-4h.01M17 16h.01" />
    if (name.includes('devops')) return <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
    if (name.includes('full stack')) return <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 9l3 3-3 3m5 0h3M5 20h14a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
    if (name.includes('mobile') || name.includes('ios') || name.includes('android')) return <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z" />
    if (name.includes('cloud')) return <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 15a4 4 0 004 4h9a5 5 0 10-.1-9.999 5.002 5.002 0 10-9.78 2.096A4.001 4.001 0 003 15z" />
    if (name.includes('security') || name.includes('cyber')) return <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
    if (name.includes('product manager') || name.includes('program manager')) return <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
    if (name.includes('qa') || name.includes('test')) return <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
    if (name.includes('machine learning') || name.includes('ml') || name.includes('ai')) return <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
    if (name.includes('network')) return <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
    if (name.includes('database') || name.includes('dba')) return <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4m0 5c0 2.21-3.582 4-8 4s-8-1.79-8-4" />
    if (name.includes('game')) return <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z" />
    if (name.includes('web developer')) return <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9" />
    if (name.includes('blockchain')) return <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
    // Marketing roles
    if (name.includes('digital marketing') || name.includes('growth marketing')) return <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
    if (name.includes('content marketing')) return <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
    if (name.includes('seo')) return <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
    if (name.includes('social media')) return <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
    if (name.includes('brand manager')) return <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
    // Sales roles
    if (name.includes('sales') || name.includes('account executive')) return <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
    // General fallback icons by category
    if (name.includes('marketing')) return <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M11 5.882V19.24a1.76 1.76 0 01-3.417.592l-2.147-6.15M18 13a3 3 0 100-6M5.436 13.683A4.001 4.001 0 017 6h1.832c4.1 0 7.625-1.234 9.168-3v14c-1.543-1.766-5.067-3-9.168-3H7a3.988 3.988 0 01-1.564-.317z" />
    // Design roles
    if (name.includes('ux') || name.includes('ui') || name.includes('product designer')) return <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01" />
    if (name.includes('graphic')) return <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
    if (name.includes('motion')) return <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
    // Project Management
    if (name.includes('project manager') || name.includes('scrum master')) return <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
    // Business Development
    if (name.includes('business development')) return <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
    if (name.includes('customer success')) return <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M14.828 14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
    // Finance roles
    if (name.includes('financial') || name.includes('accountant') || name.includes('investment') || name.includes('risk') || name.includes('controller')) return <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
    // HR roles
    if (name.includes('hr') || name.includes('recruiter') || name.includes('talent')) return <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
    // Operations roles
    if (name.includes('operations')) return <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
    if (name.includes('supply chain') || name.includes('logistics') || name.includes('procurement')) return <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
    // Healthcare roles
    if (name.includes('nurse') || name.includes('medical assistant') || name.includes('healthcare')) return <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
    if (name.includes('clinical')) return <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
    // Engineering (non-software)
    if (name.includes('mechanical') || name.includes('electrical') || name.includes('civil') || name.includes('industrial')) return <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
    // Content roles
    if (name.includes('writer') || name.includes('copywriter') || name.includes('editor') || name.includes('content strategist')) return <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
    // Education roles
    if (name.includes('teacher') || name.includes('instructional') || name.includes('trainer')) return <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
    // Legal roles
    if (name.includes('legal') || name.includes('paralegal') || name.includes('compliance')) return <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 6l3 1m0 0l-3 9a5.002 5.002 0 006.001 0M6 7l3 9M6 7l6-2m6 2l3-1m-3 1l-3 9a5.002 5.002 0 006.001 0M18 7l3 9m-3-9l-6-2m0-2v2m0 16V5m0 16H9m3 0h3" />
    // Customer Service
    if (name.includes('customer service') || name.includes('technical support')) return <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M18.364 5.636l-3.536 3.536m0 5.656l3.536 3.536M9.172 9.172L5.636 5.636m3.536 9.192l-3.536 3.536M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-5 0a4 4 0 11-8 0 4 4 0 018 0z" />
    // Research roles
    if (name.includes('research') || name.includes('lab') || name.includes('market research')) return <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
    return <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
  }

  const ReadinessCircle = ({ score }: { score: number }) => {
    const circumference = 2 * Math.PI * 45
    const strokeDashoffset = circumference - (score / 100) * circumference
    
    return (
      <div className="relative w-32 h-32">
        <svg className="transform -rotate-90 w-32 h-32">
          <circle
            cx="64"
            cy="64"
            r="45"
            stroke="#e5e7eb"
            strokeWidth="10"
            fill="none"
          />
          <circle
            cx="64"
            cy="64"
            r="45"
            stroke={score >= 70 ? '#10b981' : score >= 40 ? '#f59e0b' : '#ef4444'}
            strokeWidth="10"
            fill="none"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            className="transition-all duration-500"
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-2xl font-bold">{score}%</span>
        </div>
      </div>
    )
  }

  return (
    <div className="px-4 py-8 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        {/* Header - Premium */}
        <div className="text-center mb-12">
          <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold mb-4 tracking-tight">
            <span className="gradient-text">Career Analysis</span>
          </h1>
          <p className="text-stone-500 text-lg font-light max-w-xl mx-auto">
            Choose your target role and get personalized career insights
          </p>
        </div>

        {/* Role Selection - Premium with Search & Categories */}
        <div className="glass-card p-10 mb-10">
          <h2 className="text-xl font-semibold text-stone-900 mb-6 flex items-center gap-3 tracking-tight">
            <svg className="w-6 h-6 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
            Choose Your Target Career
          </h2>

          {/* Search Bar */}
          <div className="mb-6">
            <div className="relative">
              <svg className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-stone-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <input
                type="text"
                placeholder="Search careers (e.g., 'Software Engineer', 'Marketing')..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-12 pr-4 py-3 rounded-xl border border-stone-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 transition-all text-stone-900 placeholder:text-stone-400"
              />
            </div>
          </div>

          {/* Category Tabs */}
          <div className="flex flex-wrap gap-2 mb-8">
            {categories.map((category) => (
              <button
                key={category}
                onClick={() => setSelectedCategory(category)}
                className={`
                  px-4 py-2 rounded-xl text-sm font-medium transition-all duration-300
                  ${selectedCategory === category
                    ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/25'
                    : 'bg-stone-100 text-stone-600 hover:bg-stone-200 hover:text-stone-900'
                  }
                `}
              >
                {category}
              </button>
            ))}
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 mb-8 max-h-[500px] overflow-y-auto pr-2">
            {filteredRoles.map((role) => (
              <button
                key={role.name}
                onClick={() => setSelectedRole(role.name)}
                className={`
                  p-5 rounded-2xl border-2 transition-all duration-500 text-left group
                  ${selectedRole === role.name
                    ? 'border-indigo-500 bg-indigo-50/50 shadow-lg shadow-indigo-500/10'
                    : 'border-stone-200 hover:border-indigo-400 hover:bg-stone-50'
                  }
                `}
              >
                <div className="flex items-start gap-4">
                  <div className={`
                    w-12 h-12 rounded-2xl flex items-center justify-center transition-all duration-500 flex-shrink-0 relative
                    ${selectedRole === role.name
                      ? 'bg-gradient-to-br from-indigo-500 to-purple-600 shadow-lg shadow-indigo-500/30 scale-110 ring-4 ring-indigo-100'
                      : 'bg-stone-100 group-hover:bg-stone-200 group-hover:shadow-md'
                    }
                  `}>
                    <svg className={`w-6 h-6 transition-all duration-300 ${selectedRole === role.name ? 'text-white scale-110' : 'text-stone-500 group-hover:text-stone-700'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      {getCareerIcon(role.name)}
                    </svg>
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-base font-semibold text-stone-900 truncate">{role.name}</div>
                    <div className="text-xs text-stone-500 mt-1">{role.category}</div>
                    <div className="text-xs text-stone-400 mt-0.5">{role.skills_count} skills required</div>
                  </div>
                </div>
                
                {selectedRole === role.name && (
                  <div className="mt-3 flex items-center gap-2 text-sm text-indigo-600 font-medium">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                    Selected
                  </div>
                )}
              </button>
            ))}
          </div>

          {filteredRoles.length === 0 && (
            <div className="text-center py-8 text-stone-500">
              <svg className="w-12 h-12 mx-auto mb-3 text-stone-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <p>No careers found matching your search</p>
              <button 
                onClick={() => {setSearchQuery(''); setSelectedCategory('All')}}
                className="mt-2 text-indigo-600 hover:text-indigo-700 text-sm font-medium"
              >
                Clear filters
              </button>
            </div>
          )}
          
          <button
            onClick={handleAnalysis}
            disabled={!selectedRole || analyzing}
            className="w-full gradient-btn py-4 text-base disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:transform-none"
          >
            {analyzing ? (
              <span className="flex items-center justify-center gap-2">
                <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Analyzing Career Path...
              </span>
            ) : (
              <span className="flex items-center justify-center gap-2">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
                </svg>
                Analyze Career Path
              </span>
            )}
          </button>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl flex items-center gap-3">
            <svg className="w-5 h-5 text-red-500 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <p className="text-sm text-red-700">{error}</p>
          </div>
        )}

        {/* Results */}
        {result && (
          <div className="space-y-6">
        {/* Readiness Score - Premium */}
            <div className="glass-card p-10">
              <h3 className="text-xl font-semibold text-stone-900 mb-8 flex items-center gap-3 tracking-tight">
                <svg className="w-6 h-6 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
                Your Readiness Score
              </h3>
              <div className="flex flex-col items-center">
                <div className="relative mb-8">
                  <div className="w-56 h-56">
                    <svg className="transform -rotate-90 w-56 h-56">
                      <circle
                        cx="112"
                        cy="112"
                        r="92"
                        stroke="#f5f5f4"
                        strokeWidth="16"
                        fill="none"
                      />
                      <circle
                        cx="112"
                        cy="112"
                        r="92"
                        stroke={result.data?.readiness_score >= 70 ? '#10b981' : result.data?.readiness_score >= 40 ? '#f59e0b' : '#ef4444'}
                        strokeWidth="16"
                        fill="none"
                        strokeDasharray={2 * Math.PI * 92}
                        strokeDashoffset={2 * Math.PI * 92 - (result.data?.readiness_score || 0) / 100 * 2 * Math.PI * 92}
                        strokeLinecap="round"
                        className="transition-all duration-1000"
                      />
                    </svg>
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="text-center">
                        <span className="text-6xl font-bold text-stone-900 tracking-tight">{result.data?.readiness_score || 0}%</span>
                        <p className="text-sm text-stone-400 mt-2 font-medium">Ready</p>
                      </div>
                    </div>
                  </div>
                </div>
                <p className="text-lg text-stone-500 text-center max-w-md font-light">
                  You're <span className="font-semibold text-stone-900">{result.data?.readiness_score || 0}%</span> ready for <span className="font-semibold gradient-text">{result.data?.target_role}</span>
                </p>
              </div>
            </div>

            {/* Skills Analysis - Premium */}
            <div className="glass-card p-10">
              <h3 className="text-xl font-semibold text-stone-900 mb-8 flex items-center gap-3 tracking-tight">
                <svg className="w-6 h-6 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                </svg>
                Skills Analysis
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Your Skills - Premium */}
                <div className="p-7 bg-white rounded-2xl border border-stone-200/60 shadow-sm">
                  <h4 className="text-lg font-semibold text-stone-900 mb-5 flex items-center gap-3">
                    <div className="w-10 h-10 bg-emerald-50 rounded-xl flex items-center justify-center border border-emerald-100">
                      <svg className="w-5 h-5 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                    </div>
                    Your Skills ({result.data?.user_skills?.length || 0})
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {result.data?.user_skills?.map((skill: string, index: number) => (
                      <span key={index} className="px-4 py-2 bg-emerald-50 text-emerald-700 text-sm rounded-xl font-medium border border-emerald-100/50">
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
                
                {/* Missing Skills - Premium */}
                <div className="p-7 bg-white rounded-2xl border border-stone-200/60 shadow-sm">
                  <h4 className="text-lg font-semibold text-stone-900 mb-5 flex items-center gap-3">
                    <div className="w-10 h-10 bg-amber-50 rounded-xl flex items-center justify-center border border-amber-100">
                      <svg className="w-5 h-5 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                      </svg>
                    </div>
                    Missing Skills ({result.data?.missing_skills?.length || 0})
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {result.data?.missing_skills?.map((skill: string, index: number) => (
                      <span key={index} className="px-4 py-2 bg-amber-50 text-amber-700 text-sm rounded-xl font-medium border border-amber-100/50">
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Roadmap - Premium */}
            {result.data?.roadmap && (
              <div className="glass-card p-10">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
                  <h3 className="text-xl font-semibold text-stone-900 flex items-center gap-3 tracking-tight">
                    <svg className="w-6 h-6 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0121 18.382V7.618a1 1 0 01-.447-.894L15 4m0 13V4m0 0L9 7" />
                    </svg>
                    Your 4-Week Learning Roadmap
                  </h3>
                  <button
                    onClick={() => downloadRoadmapPDF(result.data)}
                    className="flex items-center gap-2 px-5 py-2.5 bg-white hover:bg-stone-50 text-stone-700 rounded-xl font-medium transition-colors duration-200 border border-stone-200 shadow-sm"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                    </svg>
                    Download PDF
                  </button>
                </div>
                
                <div className="space-y-8">
                  {result.data.roadmap.weeks?.map((week: any, index: number) => (
                    <div 
                      key={week.week} 
                      className="relative p-7 bg-white rounded-2xl border-l-4 border-indigo-500 hover:bg-stone-50 transition-all duration-500 border border-stone-200/60 shadow-sm"
                    >
                      {/* Week number badge - Premium */}
                      <div className="absolute -left-4 top-7 w-8 h-8 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-full flex items-center justify-center shadow-xl shadow-indigo-500/25">
                        <span className="text-white font-bold text-sm">{week.week}</span>
                      </div>
                      
                      <div className="ml-6">
                        <h4 className="text-lg font-semibold text-stone-900 mb-5 tracking-tight">
                          Week {week.week}: <span className="gradient-text">{week.goal}</span>
                        </h4>
                        
                        <div className="space-y-5">
                          <div>
                            <p className="text-sm font-semibold text-stone-400 mb-3 flex items-center gap-2 uppercase tracking-wider">
                              <svg className="w-4 h-4 text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                              </svg>
                              Topics to Learn
                            </p>
                            <ul className="space-y-2 ml-6">
                              {week.topics?.map((topic: string, topicIndex: number) => (
                                <li key={topicIndex} className="text-sm text-stone-600 flex items-center gap-3">
                                  <div className="w-2 h-2 bg-indigo-400 rounded-full"></div>
                                  {topic}
                                </li>
                              ))}
                            </ul>
                          </div>
                          
                          <div>
                            <p className="text-sm font-semibold text-stone-400 mb-3 flex items-center gap-2 uppercase tracking-wider">
                              <svg className="w-4 h-4 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
                              </svg>
                              Mini-Project
                            </p>
                            <p className="text-sm text-stone-600 ml-6 leading-relaxed">{week.mini_project}</p>
                          </div>

                          {week.free_resources && week.free_resources.length > 0 && (
                            <div>
                              <p className="text-sm font-semibold text-stone-400 mb-3 flex items-center gap-2 uppercase tracking-wider">
                                <svg className="w-4 h-4 text-cyan-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                                </svg>
                                Free Resources
                              </p>
                              <ul className="space-y-2 ml-6">
                                {week.free_resources.map((resource: string, resourceIndex: number) => (
                                  <li key={resourceIndex}>
                                    <a href="#" className="text-sm text-cyan-600 hover:text-cyan-700 hover:underline flex items-center gap-2 transition-colors">
                                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                                      </svg>
                                      {resource}
                                    </a>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
