import { useEffect, useState } from 'react'

export default function LoadingScreen() {
  const [progress, setProgress] = useState(0)
  
  useEffect(() => {
    const interval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval)
          return 100
        }
        return prev + Math.random() * 15
      })
    }, 200)
    
    return () => clearInterval(interval)
  }, [])
  
  return (
    <div className="fixed inset-0 bg-stone-100 flex flex-col items-center justify-center z-50">
      {/* Premium Light Animated Background */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-indigo-400/20 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-400/20 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
      </div>
      
      {/* Logo - Premium */}
      <div className="relative mb-10">
        <div className="w-28 h-28 rounded-3xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-2xl shadow-indigo-500/25 animate-pulse">
          <svg className="w-14 h-14 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
          </svg>
        </div>
        
        {/* Orbiting particles */}
        <div className="absolute inset-0 animate-spin" style={{ animationDuration: '3s' }}>
          <div className="absolute -top-2 left-1/2 w-4 h-4 bg-indigo-400 rounded-full shadow-lg shadow-indigo-500/50" />
        </div>
        <div className="absolute inset-0 animate-spin" style={{ animationDuration: '4s', animationDirection: 'reverse' }}>
          <div className="absolute top-1/2 -right-2 w-3 h-3 bg-purple-400 rounded-full shadow-lg shadow-purple-500/50" />
        </div>
      </div>
      
      {/* Text - Premium */}
      <h2 className="text-3xl font-bold gradient-text mb-3 tracking-tight">CareerInsight</h2>
      <p className="text-stone-500 mb-10 font-light">Loading your experience...</p>
      
      {/* Progress Bar - Premium */}
      <div className="w-72 h-2 bg-stone-200 rounded-full overflow-hidden">
        <div 
          className="h-full bg-gradient-to-r from-indigo-500 to-purple-600 rounded-full transition-all duration-300 shadow-sm"
          style={{ width: `${Math.min(progress, 100)}%` }}
        />
      </div>
      
      {/* Loading tips - Premium */}
      <div className="mt-10 text-sm text-stone-400 font-medium">
        <span className="animate-pulse">Analyzing career paths...</span>
      </div>
    </div>
  )
}
