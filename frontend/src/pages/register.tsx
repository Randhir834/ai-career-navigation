import { useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/router'
import api from '../services/api'
import { useToast } from '../contexts/ToastContext'

declare global {
  interface Window {
    google?: any
  }
}

export default function Register() {
  const router = useRouter()
  const { showToast } = useToast()
  const googleBtnRef = useRef<HTMLDivElement | null>(null)
  const [googleLoading, setGoogleLoading] = useState(false)
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    user_id: ''
  })
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)

  useEffect(() => {
    const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID
    if (!clientId) return

    let cancelled = false

    const ensureGoogleLoaded = () => {
      return new Promise<void>((resolve, reject) => {
        if (window.google?.accounts?.id) {
          resolve()
          return
        }

        let settled = false
        const settle = (fn: () => void) => {
          if (settled) return
          settled = true
          fn()
        }

        const existing = document.querySelector('script[data-google-identity="true"]') as HTMLScriptElement | null
        const script = existing || document.createElement('script')
        if (!existing) {
          script.src = 'https://accounts.google.com/gsi/client'
          script.async = true
          script.defer = true
          script.dataset.googleIdentity = 'true'
          document.head.appendChild(script)
        }

        const onLoad = () => settle(() => resolve())
        const onError = () => settle(() => reject(new Error('Failed to load Google Identity script')))

        script.addEventListener('load', onLoad, { once: true })
        script.addEventListener('error', onError, { once: true })

        const startedAt = Date.now()
        const timer = window.setInterval(() => {
          if (window.google?.accounts?.id) {
            window.clearInterval(timer)
            settle(() => resolve())
            return
          }
          if (Date.now() - startedAt > 7000) {
            window.clearInterval(timer)
            settle(() => reject(new Error('Google Identity script load timeout')))
          }
        }, 50)
      })
    }

    const renderGoogleButton = async () => {
      try {
        await ensureGoogleLoaded()
        if (cancelled || !googleBtnRef.current || !window.google?.accounts?.id) return

        window.google.accounts.id.initialize({
          client_id: clientId,
          callback: async (resp: any) => {
            try {
              setGoogleLoading(true)
              const response = await api.authWithGoogle(resp.credential)
              if (response.message === 'Login successful') {
                localStorage.setItem('user_id', response.user_id)
                if (response.name) localStorage.setItem('user_name', response.name)
                if (response.email) localStorage.setItem('user_email', response.email)
                localStorage.setItem('last_sign_in', new Date().toISOString())
                showToast('Signed up with Google', 'success')
                await router.push('/', undefined, { shallow: true })
              } else {
                showToast('Google sign up failed. Please try again.', 'error')
              }
            } catch (err: any) {
              showToast(err.message || 'Google sign up failed', 'error')
            } finally {
              setGoogleLoading(false)
            }
          },
        })

        googleBtnRef.current.innerHTML = ''
        window.google.accounts.id.renderButton(googleBtnRef.current, {
          theme: 'outline',
          size: 'large',
          width: '380',
          text: 'continue_with',
          shape: 'pill',
        })
      } catch (e) {
        console.error(e)
      }
    }

    renderGoogleButton()

    return () => {
      cancelled = true
    }
  }, [router, showToast])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const userId = formData.user_id || `user_${Date.now()}`
      
      const response = await api.registerUser({
        user_id: userId,
        name: formData.name,
        email: formData.email,
        password: formData.password,
      })

      if (response.message === 'User registered successfully') {
        setSuccess(true)
        showToast('Account created successfully!', 'success')
      } else if (response.message === 'User already exists') {
        showToast('User with this email already exists', 'warning')
      }
    } catch (err: any) {
      showToast(err.message || 'Registration failed', 'error')
    } finally {
      setLoading(false)
    }
  }

  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4 py-8">
        <div className="w-full max-w-md">
          <div className="glass-card p-10 md:p-12">
            <div className="text-center">
              <div className="w-24 h-24 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-3xl flex items-center justify-center mx-auto mb-8 shadow-xl shadow-emerald-500/25">
                <svg className="w-12 h-12 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <h2 className="text-3xl font-bold text-stone-900 mb-3 tracking-tight">Welcome Aboard!</h2>
              <p className="text-stone-500 font-light mb-10">Your account is ready. Sign in to start your career journey.</p>
              <button
                type="button"
                onClick={() => router.push('/?view=login', undefined, { shallow: true })}
                className="w-full gradient-btn py-4 text-base"
              >
                <span className="flex items-center justify-center gap-2">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1" />
                  </svg>
                  Sign In
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-8">
      <div className="w-full max-w-md">
        <div className="glass-card p-10 md:p-12">
          {/* Premium Header */}
          <div className="text-center mb-10">
            <div className="w-20 h-20 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-xl shadow-indigo-500/25">
              <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                <path d="M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z" />
                <path d="M19 8v6" />
                <path d="M22 11h-6" />
              </svg>
            </div>
            <h2 className="text-3xl font-bold text-stone-900 mb-3 tracking-tight">Create Account</h2>
            <p className="text-stone-500 font-light">Start your AI-powered career journey</p>
          </div>
          
          {/* Premium Form */}
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-stone-700 mb-2">
                Full Name
              </label>
              <input
                type="text"
                id="name"
                required
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="modern-input"
                placeholder="Enter your full name"
              />
            </div>

            <div>
              <label htmlFor="email" className="block text-sm font-medium text-stone-700 mb-2">
                Email Address
              </label>
              <input
                type="email"
                id="email"
                required
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="modern-input"
                placeholder="Enter your email"
              />
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-stone-700 mb-2">
                Password
              </label>
              <input
                type="password"
                id="password"
                required
                maxLength={72}
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                className="modern-input"
                placeholder="Create a password"
              />
            </div>

            {/* Premium Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full gradient-btn py-4 text-base disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:transform-none"
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Creating account...
                </span>
              ) : (
                <span className="flex items-center justify-center gap-2">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
                  </svg>
                  Create Account
                </span>
              )}
            </button>

            <div className="pt-2">
              <div ref={googleBtnRef} />
              {googleLoading ? (
                <p className="mt-2 text-center text-sm text-stone-500">Signing up with Google...</p>
              ) : null}
            </div>
          </form>

          {/* Premium Footer */}
          <p className="mt-8 text-center text-sm text-stone-500">
            Already have an account?{' '}
            <button
              type="button"
              onClick={() => router.push('/?view=login', undefined, { shallow: true })}
              className="text-indigo-600 hover:text-indigo-700 font-semibold transition-colors"
            >
              Sign in
            </button>
          </p>
        </div>
      </div>
    </div>
  )
}
