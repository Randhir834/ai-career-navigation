import { useState, useEffect, useCallback } from 'react'
import Head from 'next/head'
import { useRouter } from 'next/router'
import Dashboard from './dashboard'
import Upload from './upload'
import Analysis from './analysis'
import AtsPage from './ats/AtsPage'
import Community from './community'
import Register from './register'
import Login from './login'
import Profile from './profile'

import api from '../services/api'

import { ToastProvider } from '../contexts/ToastContext'
import Footer from '../components/Footer'

// Modern animated background component
const AnimatedBackground = () => (
  <div className="fixed inset-0 -z-10 overflow-hidden">
    {/* Gradient mesh background */}
    <div className="absolute inset-0 bg-mesh" />
    
    {/* Animated gradient orbs */}
    <div className="absolute top-0 left-1/4 w-96 h-96 bg-indigo-500/20 rounded-full blur-3xl animate-pulse" />
    <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-purple-500/20 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
    <div className="absolute top-1/2 left-1/2 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '2s' }} />
    
    {/* Grid pattern overlay */}
    <div 
      className="absolute inset-0 opacity-[0.03]"
      style={{
        backgroundImage: `linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px),
                          linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)`,
        backgroundSize: '50px 50px'
      }}
    />
  </div>
)

// Navigation item component - Premium Enhanced
const NavItem = ({ 
  active, 
  onClick, 
  children,
  icon
}: { 
  active: boolean
  onClick: () => void
  children: React.ReactNode
  icon?: React.ReactNode
}) => (
  <button
    onClick={onClick}
    className={`
      relative px-5 py-2.5 rounded-xl text-base font-semibold transition-all duration-300
      flex items-center group
      ${active 
        ? 'text-indigo-700' 
        : 'text-stone-600 hover:text-stone-900'
      }
    `}
  >
    {/* Active background with border */}
    {active && (
      <span className="absolute inset-0 bg-indigo-50 border border-indigo-200 rounded-xl shadow-sm" />
    )}
    
    {/* Hover background */}
    <span className={`
      absolute inset-0 rounded-xl transition-all duration-300
      ${active 
        ? 'bg-indigo-50' 
        : 'bg-stone-100/0 group-hover:bg-stone-100'
      }
    `} />
    
    {/* Text */}
    <span className="relative z-10">
      {children}
    </span>
  </button>
)

export default function Home() {
  const router = useRouter()
  const [currentView, setCurrentView] = useState<'dashboard' | 'upload' | 'analysis' | 'ats' | 'community' | 'register' | 'login' | 'profile'>('dashboard')
  const [userId, setUserId] = useState<string | null>(null)
  const [userName, setUserName] = useState<string | null>(null)

  const [hasResume, setHasResume] = useState<boolean | null>(null)

  const [isScrolled, setIsScrolled] = useState(false)

  const syncAuthFromStorage = useCallback(() => {
    const savedUserId = localStorage.getItem('user_id')
    const savedUserName = localStorage.getItem('user_name')
    setUserId(savedUserId)
    setUserName(savedUserName)
  }, [])

  useEffect(() => {
    if (!router.isReady) return

    syncAuthFromStorage()

    const viewParam = typeof router.query.view === 'string' ? router.query.view : null
    const savedUserId = localStorage.getItem('user_id')

    if (savedUserId && (viewParam === 'login' || viewParam === 'register')) {
      setCurrentView('dashboard')
      return
    }

    if (!savedUserId && viewParam === 'profile') {
      router.push('/login')
      return
    }

    if (viewParam === 'login') {
      router.push('/login')
      return
    }
    if (viewParam === 'register') {
      setCurrentView('register')
      return
    }
    if (viewParam === 'profile') {
      setCurrentView('profile')
      return
    }

    if (
      viewParam === 'dashboard' ||
      viewParam === 'upload' ||
      viewParam === 'analysis' ||
      viewParam === 'ats' ||
      viewParam === 'community'
    ) {
      setCurrentView(viewParam)
      return
    }

    setCurrentView('dashboard')
  }, [router.isReady, router.query.view, syncAuthFromStorage])

  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === 'user_id' || e.key === 'user_name') {
        syncAuthFromStorage()
      }
    }

    const onFocus = () => syncAuthFromStorage()
    
    const onScroll = () => {
      setIsScrolled(window.scrollY > 20)
    }

    window.addEventListener('storage', onStorage)
    window.addEventListener('focus', onFocus)
    window.addEventListener('scroll', onScroll)
    
    return () => {
      window.removeEventListener('storage', onStorage)
      window.removeEventListener('focus', onFocus)
      window.removeEventListener('scroll', onScroll)
    }
  }, [syncAuthFromStorage])

  useEffect(() => {
    const guestUploadCount = localStorage.getItem('guest_upload_count')

    if (!userId) {
      setHasResume(!!guestUploadCount && parseInt(guestUploadCount) >= 1)
      return
    }

    const check = async () => {
      try {
        await api.getLatestResume(userId)
        setHasResume(true)
      } catch {
        setHasResume(false)
      }
    }

    check()
  }, [userId])

  const navigateTo = (view: typeof currentView) => {
    if (view === 'login') {
      router.push('/login')
      return
    }

    const effectiveUserId = userId ?? localStorage.getItem('user_id')

    if (!effectiveUserId && view !== 'register') {
      router.push('/login')
      return
    }

    setCurrentView(view)
    router.push(`/?view=${view}`, undefined, { shallow: true })
  }

  const handleLogout = () => {
    localStorage.removeItem('user_id')
    localStorage.removeItem('user_name')
    localStorage.removeItem('user_email')
    setUserId(null)
    setUserName(null)
    navigateTo('login')
  }

  // Icons - Enhanced size for better visibility
  const HomeIcon = () => (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
    </svg>
  )

  const UploadIcon = () => (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
    </svg>
  )

  const AnalysisIcon = () => (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
    </svg>
  )

  const AtsIcon = () => (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
    </svg>
  )

  const CommunityIcon = () => (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
    </svg>
  )

  return (
    <ToastProvider>
      <Head>
        {/* Primary Meta Tags */}
        <title>CareerInsight - AI-Powered Career Navigation & Resume Analysis</title>
        <meta name="description" content="Transform your career with AI-powered resume analysis, personalized learning roadmaps, and career readiness scores. Get tailored guidance for your dream job." />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="keywords" content="career navigation, resume analysis, AI career coach, job search, learning roadmap, career guidance, skills gap analysis" />
        <meta name="author" content="CareerInsight" />
        <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1" />
        
        {/* Canonical URL */}
        <link rel="canonical" href="https://careerinsight.app" />
        
        {/* Open Graph / Facebook */}
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://careerinsight.app" />
        <meta property="og:title" content="CareerInsight - AI-Powered Career Navigation" />
        <meta property="og:description" content="Transform your career with AI-powered resume analysis and personalized learning roadmaps. Get tailored guidance for your dream job." />
        <meta property="og:image" content="https://careerinsight.app/og-image.png" />
        <meta property="og:site_name" content="CareerInsight" />
        <meta property="og:locale" content="en_US" />
        
        {/* Twitter */}
        <meta property="twitter:card" content="summary_large_image" />
        <meta property="twitter:url" content="https://careerinsight.app" />
        <meta property="twitter:title" content="CareerInsight - AI-Powered Career Navigation" />
        <meta property="twitter:description" content="Transform your career with AI-powered resume analysis and personalized learning roadmaps." />
        <meta property="twitter:image" content="https://careerinsight.app/og-image.png" />
        
        {/* Favicon */}
        <link rel="icon" href="/favicon.ico" />
        <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png" />
        <link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png" />
        <link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png" />
        <link rel="manifest" href="/site.webmanifest" />
        
        {/* Theme Color */}
        <meta name="theme-color" content="#6366f1" />
        <meta name="msapplication-TileColor" content="#6366f1" />
        
        {/* Structured Data - JSON-LD */}
        <script type="application/ld+json" dangerouslySetInnerHTML={{__html: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "WebApplication",
          "name": "CareerInsight",
          "description": "AI-powered career navigation and resume analysis platform",
          "url": "https://careerinsight.app",
          "applicationCategory": "CareerDevelopment",
          "operatingSystem": "Any",
          "offers": {
            "@type": "Offer",
            "price": "0",
            "priceCurrency": "USD"
          },
          "aggregateRating": {
            "@type": "AggregateRating",
            "ratingValue": "4.8",
            "ratingCount": "1000"
          },
          "creator": {
            "@type": "Organization",
            "name": "CareerInsight"
          }
        })}} />
      </Head>

      <div className="min-h-screen bg-stone-50 text-stone-800">
        <AnimatedBackground />

        {/* Modern Premium Navbar */}
        {currentView !== 'login' && currentView !== 'register' && (
          <nav 
            className={`
              fixed top-0 left-0 right-0 z-50 transition-all duration-500
              ${isScrolled 
                ? 'bg-white/90 backdrop-blur-xl border-b border-gray-200 shadow-sm' 
                : 'bg-transparent'
              }
            `}
          >
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="flex items-center justify-between h-16">
                {/* Logo - Premium Classic */}
                <div 
                  className="flex items-center gap-2.5 cursor-pointer group"
                  onClick={() => navigateTo('dashboard')}
                >
                  <div className="relative w-10 h-10">
                    {/* Outer refined border */}
                    <div className="absolute inset-0 rounded-xl bg-gradient-to-br from-indigo-500/20 to-purple-500/20" />
                    {/* Main container */}
                    <div className="absolute inset-[1px] rounded-[11px] bg-white border border-indigo-100 flex items-center justify-center shadow-sm">
                      {/* Elegant compass rose icon */}
                      <svg className="w-5 h-5 text-indigo-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
                        <circle cx="12" cy="12" r="3" />
                        <path d="M12 2v4M12 18v4M2 12h4M18 12h4" />
                        <path d="m4.93 4.93 2.83 2.83m8.48 8.48 2.83 2.83M4.93 19.07l2.83-2.83m8.48-8.48 2.83-2.83" />
                      </svg>
                    </div>
                  </div>
                  <span className="text-xl font-semibold tracking-tight">
                    <span className="text-stone-800">Career</span>
                    <span className="text-indigo-600">Insight</span>
                  </span>
                </div>

                {/* Navigation Items */}
                <div className="hidden md:flex items-center gap-1">
                  <NavItem 
                    active={currentView === 'dashboard'} 
                    onClick={() => navigateTo('dashboard')}
                    icon={<HomeIcon />}
                  >
                    Home
                  </NavItem>
                  
                  <NavItem 
                    active={currentView === 'upload'} 
                    onClick={() => {
                      navigateTo('upload')
                    }}
                    icon={<UploadIcon />}
                  >
                    Upload
                  </NavItem>
                  
                  <NavItem 
                    active={currentView === 'analysis'} 
                    onClick={() => navigateTo('analysis')}
                    icon={<AnalysisIcon />}
                  >
                    Analysis
                  </NavItem>

                  <NavItem 
                    active={currentView === 'ats'} 
                    onClick={() => navigateTo('ats')}
                    icon={<AtsIcon />}
                  >
                    ATS Score
                  </NavItem>
                  
                  <NavItem 
                    active={currentView === 'community'} 
                    onClick={() => navigateTo('community')}
                    icon={<CommunityIcon />}
                  >
                    Community
                  </NavItem>
                </div>

                {/* Auth Section - Premium */}
                <div className="flex items-center gap-3">
                  {userId ? (
                    <button
                      type="button"
                      onClick={() => navigateTo('profile')}
                      className="
                        flex items-center gap-2 px-4 py-2 rounded-xl
                        bg-stone-100 hover:bg-stone-200 
                        border border-stone-200 hover:border-stone-300
                        transition-all duration-300
                        group
                      "
                    >
                      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-semibold text-sm shadow-md">
                        {userName?.charAt(0).toUpperCase() || 'U'}
                      </div>
                      <span className="text-sm font-semibold text-stone-700 group-hover:text-stone-900">
                        {userName || 'Profile'}
                      </span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => router.push('/login')}
                      className="gradient-btn px-6 py-2.5 text-sm"
                    >
                      Sign In
                    </button>
                  )}
                </div>
              </div>
            </div>
          </nav>
        )}

        {/* Main Content Area */}
        <main className={currentView === 'login' || currentView === 'register' ? '' : 'pt-16'}>
          <div className="page-transition">
            {currentView === 'dashboard' && <Dashboard navigateTo={navigateTo} />}
            {currentView === 'upload' && <Upload />}
            {currentView === 'analysis' && <Analysis />}
            {currentView === 'ats' && <AtsPage />}
            {currentView === 'community' && <Community />}
            {currentView === 'register' && <Register />}
            {currentView === 'login' && <Login />}
            {currentView === 'profile' && <Profile />}
          </div>
        </main>

  {/* Footer - Only show on home page */}
  {currentView === 'dashboard' && <Footer />}
      </div>
    </ToastProvider>
  )
}
