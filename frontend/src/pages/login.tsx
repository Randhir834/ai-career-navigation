import { useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/router'
import api from '../services/api'
import { useToast } from '../contexts/ToastContext'

declare global {
  interface Window {
    google?: any
  }
}

export default function Login() {
  const router = useRouter()
  const { showToast } = useToast()
  const googleBtnRef = useRef<HTMLDivElement | null>(null)
  const [googleLoading, setGoogleLoading] = useState(false)
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  })
  const [loading, setLoading] = useState(false)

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
                showToast('Signed in with Google', 'success')
                await router.push('/', undefined, { shallow: true })
              } else {
                showToast('Google login failed. Please try again.', 'error')
              }
            } catch (err: any) {
              showToast(err.message || 'Google login failed', 'error')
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
      const response = await api.loginUser({
        email: formData.email,
        password: formData.password,
      })

      if (response.message === 'Login successful') {
        localStorage.setItem('user_id', response.user_id)
        if (response.name) localStorage.setItem('user_name', response.name)
        if (response.email) localStorage.setItem('user_email', response.email)
        localStorage.setItem('last_sign_in', new Date().toISOString())
        showToast('Welcome back! Login successful', 'success')
        await router.push('/', undefined, { shallow: true })
      } else {
        showToast('Login failed. Please try again.', 'error')
      }
    } catch (err: any) {
      showToast(err.message || 'Login failed', 'error')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-8">
      <div className="w-full max-w-md">
        <div className="glass-card p-10 md:p-12">
          {/* Premium Header */}
          <div className="text-center mb-10">
            <div className="w-20 h-20 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-xl shadow-indigo-500/25">
              <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M9 21H6a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3h3" />
                <path d="M16 17l5-5-5-5" />
                <path d="M21 12H9" />
              </svg>
            </div>
            <h2 className="text-3xl font-bold text-stone-900 mb-3 tracking-tight">Welcome Back</h2>
            <p className="text-stone-500 font-light">Sign in to access your career insights</p>
          </div>

          {/* Premium Form */}
          <form onSubmit={handleSubmit} className="space-y-6">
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
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                className="modern-input"
                placeholder="Enter your password"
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
                  Signing in...
                </span>
              ) : (
                <span className="flex items-center justify-center gap-2">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1" />
                  </svg>
                  Sign In
                </span>
              )}
            </button>

            <div className="pt-2">
              <div ref={googleBtnRef} />
              {googleLoading ? (
                <p className="mt-2 text-center text-sm text-stone-500">Signing in with Google...</p>
              ) : null}
            </div>
          </form>

          {/* Premium Footer */}
          <p className="mt-8 text-center text-sm text-stone-500">
            Don't have an account?{' '}
            <button
              type="button"
              onClick={() => router.push('/?view=register', undefined, { shallow: true })}
              className="text-indigo-600 hover:text-indigo-700 font-semibold transition-colors"
            >
              Create an account
            </button>
          </p>
        </div>
      </div>
    </div>
  )
}
