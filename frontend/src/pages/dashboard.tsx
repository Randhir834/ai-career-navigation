import { useState, useEffect } from 'react'
import { useRouter } from 'next/router'
import api from '../services/api'

// Animated counter hook
const useCounter = (end: number, duration: number = 2000) => {
  const [count, setCount] = useState(0)
  
  useEffect(() => {
    let startTime: number | null = null
    const animate = (currentTime: number) => {
      if (!startTime) startTime = currentTime
      const progress = Math.min((currentTime - startTime) / duration, 1)
      setCount(Math.floor(progress * end))
      if (progress < 1) {
        requestAnimationFrame(animate)
      }
    }
    requestAnimationFrame(animate)
  }, [end, duration])
  
  return count
}

// Floating Icon Animation Component
const FloatingIcon = ({ 
  children, 
  delay = 0,
  className = ""
}: { 
  children: React.ReactNode
  delay?: number
  className?: string
}) => (
  <div 
    className={`absolute animate-float ${className}`}
    style={{ animationDelay: `${delay}s` }}
  >
    {children}
  </div>
)

// Feature Card Component - Premium Design
const FeatureCard = ({ 
  icon, 
  title, 
  description, 
  gradient = 'from-indigo-500 to-purple-600',
  delay = 0 
}: { 
  icon: React.ReactNode
  title: string
  description: string
  gradient?: string
  delay?: number
}) => (
  <div 
    className="glass-card p-8 hover-lift group"
    style={{ animationDelay: `${delay}ms` }}
  >
    {/* Premium glow effect */}
    <div className={`absolute -inset-0.5 bg-gradient-to-r ${gradient} rounded-2xl opacity-0 group-hover:opacity-10 transition-all duration-700 blur-2xl`} />
    
    <div className="relative">
      {/* Premium Icon Container */}
      <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${gradient} flex items-center justify-center mb-5 shadow-lg shadow-indigo-500/25 group-hover:shadow-xl group-hover:shadow-indigo-500/30 group-hover:scale-105 transition-all duration-500`}>
        {icon}
      </div>
      
      {/* Premium Content */}
      <h3 className="text-lg font-semibold text-stone-900 mb-3 group-hover:text-indigo-600 transition-colors duration-300 tracking-tight">
        {title}
      </h3>
      <p className="text-sm text-stone-500 leading-relaxed">
        {description}
      </p>
    </div>
  </div>
)

// Stat Card Component - Premium Design
const StatCard = ({ 
  value, 
  label, 
  suffix = '',
  icon,
  delay = 0
}: { 
  value: number
  label: string
  suffix?: string
  icon: React.ReactNode
  delay?: number
}) => {
  const count = useCounter(value, 2000)
  
  return (
    <div 
      className="glass-card p-6 flex items-center gap-5 hover-lift"
      style={{ animationDelay: `${delay}ms` }}
    >
      <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-indigo-100 to-purple-100 flex items-center justify-center border border-indigo-200">
        {icon}
      </div>
      <div>
        <div className="text-4xl font-bold gradient-text tracking-tight">
          {count}{suffix}
        </div>
        <div className="text-sm text-stone-500 font-medium tracking-wide uppercase">{label}</div>
      </div>
    </div>
  )
}

// Action Button Component - Premium
const ActionButton = ({ 
  onClick, 
  children, 
  variant = 'primary',
  icon
}: { 
  onClick: () => void
  children: React.ReactNode
  variant?: 'primary' | 'secondary'
  icon?: React.ReactNode
}) => {
  const baseClasses = "relative px-8 py-4 rounded-xl font-semibold text-sm flex items-center gap-3 transition-all duration-500 group overflow-hidden"
  
  const variantClasses = variant === 'primary'
    ? "gradient-btn"
    : "bg-white hover:bg-stone-50 border border-stone-200 hover:border-stone-300 text-stone-700 shadow-sm hover:shadow-md"
  
  return (
    <button onClick={onClick} className={`${baseClasses} ${variantClasses}`}>
      {/* Premium shimmer effect */}
      <span className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
      
      {/* Content */}
      <span className="relative z-10 flex items-center gap-3">
        {icon}
        {children}
      </span>
    </button>
  )
}

// Career Category Card
const CareerCategoryCard = ({ 
  icon, 
  title, 
  count,
  color,
  onClick
}: { 
  icon: React.ReactNode
  title: string
  count: number
  color: string
  onClick?: () => void
}) => (
  <div 
    onClick={onClick}
    className={`glass-card p-6 hover-lift group cursor-pointer flex flex-col gap-3 ${onClick ? 'hover:border-indigo-300' : ''}`}
  >
    <div className={`w-12 h-12 shrink-0 rounded-2xl ${color} flex items-center justify-center shadow-lg group-hover:scale-105 transition-transform duration-300 will-change-transform`}>
      <span className="pointer-events-none">
        {icon}
      </span>
    </div>
    <div className="min-w-0">
      <h3 className="text-lg font-semibold text-stone-900 leading-snug">{title}</h3>
      <p className="text-sm text-stone-500 mt-1">{count}+ careers</p>
    </div>
  </div>
)

// Testimonial Card
const TestimonialCard = ({ 
  quote, 
  author, 
  role,
  delay = 0
}: { 
  quote: string
  author: string
  role: string
  delay?: number
}) => (
  <div 
    className="glass-card p-8 hover-lift"
    style={{ animationDelay: `${delay}ms` }}
  >
    <svg className="w-10 h-10 text-indigo-200 mb-4" fill="currentColor" viewBox="0 0 24 24">
      <path d="M14.017 21v-7.391c0-5.704 3.731-9.57 8.983-10.609l.995 2.151c-2.432.917-3.995 3.638-3.995 5.849h4v10h-9.983zm-14.017 0v-7.391c0-5.704 3.748-9.57 9-10.609l.996 2.151c-2.433.917-3.996 3.638-3.996 5.849h3.983v10h-9.983z"/>
    </svg>
    <p className="text-stone-600 mb-6 leading-relaxed italic">"{quote}"</p>
    <div className="flex items-center gap-3">
      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-semibold">
        {author.charAt(0)}
      </div>
      <div>
        <div className="font-semibold text-stone-900">{author}</div>
        <div className="text-sm text-stone-500">{role}</div>
      </div>
    </div>
  </div>
)

// Trust Badge
const TrustBadge = ({ icon, label }: { icon: React.ReactNode; label: string }) => (
  <div className="flex items-center gap-2 text-stone-500">
    {icon}
    <span className="text-sm font-medium">{label}</span>
  </div>
)

export default function Dashboard({ navigateTo }: { navigateTo: (view: "dashboard" | "upload" | "analysis" | "ats" | "community" | "register" | "login" | "profile") => void }) {
  const router = useRouter()

  const handleNavigate = (view: "dashboard" | "upload" | "analysis" | "community" | "register" | "login" | "profile") => {
    navigateTo(view)
  }


  const careerCategories = [
    { icon: <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" /></svg>, title: "Technology", count: 10, color: "bg-gradient-to-br from-blue-500 to-indigo-600" },
    { icon: <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" /></svg>, title: "Data & Analytics", count: 4, color: "bg-gradient-to-br from-indigo-500 to-purple-600" },
    { icon: <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01" /></svg>, title: "Design", count: 5, color: "bg-gradient-to-br from-pink-500 to-rose-600" },
    { icon: <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>, title: "Finance", count: 5, color: "bg-gradient-to-br from-emerald-500 to-teal-600" },
    { icon: <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" /></svg>, title: "HR & People", count: 5, color: "bg-gradient-to-br from-orange-500 to-amber-600" },
    { icon: <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" /></svg>, title: "Healthcare", count: 5, color: "bg-gradient-to-br from-cyan-500 to-blue-600" },
    { icon: <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M11 5.882V19.24a1.76 1.76 0 01-3.417.592l-2.147-6.15M18 13a3 3 0 100-6M5.436 13.683A4.001 4.001 0 017 6h1.832c4.1 0 7.625-1.234 9.168-3v14c-1.543-1.766-5.067-3-9.168-3H7a3.988 3.988 0 01-1.564-.317z" /></svg>, title: "Marketing", count: 6, color: "bg-gradient-to-br from-violet-500 to-purple-600" },
    { icon: <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" /></svg>, title: "Operations", count: 5, color: "bg-gradient-to-br from-slate-500 to-gray-600" },
  ]

  const testimonials = [
    { quote: "CareerInsight helped me transition from marketing to data science in just 6 months. The personalized roadmap was exactly what I needed.", author: "Sarah Chen", role: "Data Scientist at Google" },
    { quote: "The AI analysis identified skills I didn't even know I had. Now I'm a Senior Frontend Developer at a top tech company.", author: "Marcus Johnson", role: "Senior Developer at Meta" },
    { quote: "I was stuck in my career for years. This platform showed me exactly what I needed to learn to become a Product Manager.", author: "Emily Rodriguez", role: "Product Manager at Spotify" },
  ]

  return (
    <div className="px-4 py-8 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-16">
        
        {/* Hero Section - Enhanced with Floating Elements */}
        <section className="relative min-h-[600px] flex items-center justify-center">
          {/* Animated Background Elements */}
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            
            {/* Floating Icons */}
            <FloatingIcon delay={0} className="top-20 left-[10%]">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500/20 to-indigo-500/20 backdrop-blur-sm border border-white/20 flex items-center justify-center">
                <svg className="w-8 h-8 text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" /></svg>
              </div>
            </FloatingIcon>
            
            <FloatingIcon delay={1.5} className="top-32 right-[15%]">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-purple-500/20 to-pink-500/20 backdrop-blur-sm border border-white/20 flex items-center justify-center">
                <svg className="w-7 h-7 text-purple-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" /></svg>
              </div>
            </FloatingIcon>
            
            <FloatingIcon delay={0.8} className="bottom-40 left-[20%]">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-cyan-500/20 to-blue-500/20 backdrop-blur-sm border border-white/20 flex items-center justify-center">
                <svg className="w-6 h-6 text-cyan-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
              </div>
            </FloatingIcon>
            
            <FloatingIcon delay={2.2} className="bottom-32 right-[10%]">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-emerald-500/20 to-teal-500/20 backdrop-blur-sm border border-white/20 flex items-center justify-center">
                <svg className="w-8 h-8 text-emerald-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
              </div>
            </FloatingIcon>
          </div>
          
          <div className="relative glass-card p-12 md:p-20 lg:p-24 text-center w-full min-h-[70vh] flex flex-col items-center justify-center">
            {/* Badge */}
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-indigo-50/80 border border-indigo-200 mb-8">
              <span className="flex h-2 w-2 rounded-full bg-indigo-500 animate-pulse" />
              <span className="text-sm font-medium text-indigo-700">Now supporting 60+ career paths</span>
            </div>
            
            {/* Heading */}
            <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold mb-6 tracking-tight">
              <span className="text-stone-900">Navigate Your </span>
              <span className="gradient-text">Dream Career</span>
            </h1>
            
            {/* Description */}
            <p className="text-lg md:text-xl text-stone-500 max-w-2xl mx-auto mb-10 leading-relaxed font-light">
              Upload your resume, get AI-powered analysis across 60+ industries, and receive personalized 
              learning roadmaps tailored to your career goals.
            </p>
            
            {/* CTA Buttons */}
            <div className="flex flex-wrap justify-center gap-4 mb-10">
              <ActionButton 
                onClick={() => navigateTo('upload')}
                variant="primary"
                icon={
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                  </svg>
                }
              >
                Upload Resume Free
              </ActionButton>
              
              <ActionButton 
                onClick={() => navigateTo('analysis')}
                variant="secondary"
                icon={
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                  </svg>
                }
              >
                Explore Careers
              </ActionButton>
            </div>
            
            {/* Trust Indicators */}
            <div className="flex flex-wrap justify-center gap-6 text-sm">
              <TrustBadge 
                icon={<svg className="w-5 h-5 text-emerald-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>}
                label="100% Free to use"
              />
              <TrustBadge 
                icon={<svg className="w-5 h-5 text-emerald-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" /></svg>}
                label="Secure & Private"
              />
              <TrustBadge 
                icon={<svg className="w-5 h-5 text-emerald-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>}
                label="AI-Powered Analysis"
              />
            </div>
          </div>
        </section>

        {/* Career Categories Section */}
        <section>
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-stone-900 mb-4 tracking-tight">Explore Career Paths</h2>
            <p className="text-lg text-stone-500 font-light max-w-2xl mx-auto">From technology to healthcare, discover your perfect career match across 12 industries</p>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {careerCategories.map((category, index) => (
              <CareerCategoryCard 
                key={index} 
                {...category} 
                onClick={() => navigateTo('analysis')}
              />
            ))}
          </div>
          
          <div className="text-center mt-8">
            <button 
              onClick={() => navigateTo('analysis')}
              className="inline-flex items-center gap-2 text-indigo-600 hover:text-indigo-700 font-semibold transition-colors"
            >
              View all 60+ careers
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" /></svg>
            </button>
          </div>
        </section>

        {/* Features Grid - Premium */}
        <section>
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-stone-900 mb-4 tracking-tight">Powerful Features</h2>
            <p className="text-lg text-stone-500 font-light">Everything you need to accelerate your career growth</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <FeatureCard
              icon={
                <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              }
              title="Smart Resume Analysis"
              description="AI-powered parsing extracts your skills, experience, and qualifications automatically from any resume format."
              gradient="from-blue-500 to-indigo-600"
              delay={0}
            />
            
            <FeatureCard
              icon={
                <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
              }
              title="Career Readiness Score"
              description="Know exactly how prepared you are for your target role with detailed gap analysis and readiness metrics."
              gradient="from-indigo-500 to-purple-600"
              delay={100}
            />
            
            <FeatureCard
              icon={
                <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
                </svg>
              }
              title="Personalized Roadmaps"
              description="Get week-by-week learning plans with curated free resources, projects, and milestones tailored to your goals."
              gradient="from-purple-500 to-pink-600"
              delay={200}
            />
          </div>
        </section>

        {/* Stats Section */}
        <section>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <StatCard
              value={60}
              suffix="+"
              label="Career Paths"
              icon={
                <svg className="w-6 h-6 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
              }
              delay={0}
            />
            
            <StatCard
              value={500}
              suffix="+"
              label="Skills Tracked"
              icon={
                <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
                </svg>
              }
              delay={100}
            />
            
            <StatCard
              value={12}
              suffix=""
              label="Industries"
              icon={
                <svg className="w-6 h-6 text-cyan-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                </svg>
              }
              delay={200}
            />
            
            <StatCard
              value={100}
              suffix="%"
              label="Free Forever"
              icon={
                <svg className="w-6 h-6 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              }
              delay={300}
            />
          </div>
        </section>

        {/* How It Works - Premium */}
        <section className="glass-card p-10 md:p-14">
          <div className="text-center mb-14">
            <h2 className="text-3xl md:text-4xl font-bold text-stone-900 mb-4 tracking-tight">How It Works</h2>
            <p className="text-lg text-stone-500 font-light">Three simple steps to your career transformation</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
            {[
              {
                step: '01',
                title: 'Upload Resume',
                description: 'Upload your resume in PDF format. Our AI will parse and analyze your skills and experience.',
                color: 'from-blue-500 to-indigo-500'
              },
              {
                step: '02',
                title: 'Get Analysis',
                description: 'Receive detailed career readiness scores and identify skill gaps for your target role.',
                color: 'from-indigo-500 to-purple-500'
              },
              {
                step: '03',
                title: 'Follow Roadmap',
                description: 'Get a personalized learning roadmap with curated resources and weekly milestones.',
                color: 'from-purple-500 to-pink-500'
              }
            ].map((item, index) => (
              <div key={index} className="relative text-center group">
                {/* Premium connector line */}
                {index < 2 && (
                  <div className="hidden md:block absolute top-16 left-[60%] w-[80%] h-0.5 bg-gradient-to-r from-indigo-300/50 to-transparent" />
                )}
                
                {/* Premium Step number */}
                <div className={`w-28 h-28 mx-auto mb-6 rounded-3xl bg-gradient-to-br ${item.color} flex items-center justify-center shadow-xl shadow-indigo-500/25 group-hover:shadow-2xl group-hover:shadow-indigo-500/30 group-hover:scale-105 transition-all duration-500`}>
                  <span className="text-4xl font-bold text-white tracking-tighter">{item.step}</span>
                </div>
                
                <h3 className="text-xl font-semibold text-stone-900 mb-3 tracking-tight">{item.title}</h3>
                <p className="text-sm text-stone-500 leading-relaxed max-w-xs mx-auto">{item.description}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Testimonials Section */}
        <section>
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-stone-900 mb-4 tracking-tight">Success Stories</h2>
            <p className="text-lg text-stone-500 font-light">See how professionals transformed their careers</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {testimonials.map((testimonial, index) => (
              <TestimonialCard key={index} {...testimonial} delay={index * 100} />
            ))}
          </div>
        </section>

        {/* Final CTA Section */}
        <section className="relative">
          <div className="absolute inset-0 bg-gradient-to-r from-indigo-500/5 to-purple-500/5 rounded-3xl" />
          <div className="relative glass-card p-10 md:p-14 text-center">
            <h2 className="text-3xl md:text-4xl font-bold text-stone-900 mb-4 tracking-tight">Ready to Transform Your Career?</h2>
            <p className="text-lg text-stone-500 mb-8 max-w-2xl mx-auto">Join thousands of professionals who have accelerated their career growth with AI-powered guidance.</p>
            
            <div className="flex flex-wrap justify-center gap-4">
              <ActionButton 
                onClick={() => navigateTo('upload')}
                variant="primary"
                icon={
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                  </svg>
                }
              >
                Get Started Free
              </ActionButton>
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}
