import { useEffect, useMemo, useState } from 'react'
import { useRouter } from 'next/router'
import api from '../services/api'
import { useToast } from '../contexts/ToastContext'

export default function Profile() {
  const router = useRouter()
  const { showToast } = useToast()
  const [userId, setUserId] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [profile, setProfile] = useState<any>(null)
  const [copiedKey, setCopiedKey] = useState<'email' | 'userId' | null>(null)
  const [logoutLoading, setLogoutLoading] = useState(false)
  const [resumeLoading, setResumeLoading] = useState(false)
  const [latestResume, setLatestResume] = useState<any>(null)
  const [progressLoading, setProgressLoading] = useState(false)
  const [progress, setProgress] = useState<any[] | null>(null)
  const [progressError, setProgressError] = useState<string | null>(null)
  const [settingsName, setSettingsName] = useState('')
  const [settingsEmail, setSettingsEmail] = useState('')
  const [savingSettings, setSavingSettings] = useState(false)

  const handleLogout = async () => {
    if (logoutLoading) return
    setLogoutLoading(true)
    try {
      localStorage.removeItem('user_id')
      localStorage.removeItem('user_name')
      localStorage.removeItem('user_email')
      await router.push('/?view=login', undefined, { shallow: true })
    } finally {
      setLogoutLoading(false)
    }
  }

  const displayName = useMemo(() => profile?.name || 'User', [profile?.name])
  const displayEmail = useMemo(() => profile?.email || '-', [profile?.email])
  const displayUserId = useMemo(() => profile?.user_id || userId || '-', [profile?.user_id, userId])
  const memberSince = useMemo(
    () => (profile?.created_at ? new Date(profile.created_at).toLocaleDateString() : '-'),
    [profile?.created_at]
  )

  const authProvider = useMemo(() => {
    const id = (displayUserId || '').toLowerCase()
    if (!id || id === '-') return '-'
    if (id.startsWith('google_') || id.includes('google')) return 'Google'
    return 'Email & Password'
  }, [displayUserId])

  const lastSignIn = useMemo(() => {
    const raw = typeof window !== 'undefined' ? localStorage.getItem('last_sign_in') : null
    if (!raw) return '-'
    const d = new Date(raw)
    if (Number.isNaN(d.getTime())) return '-'
    return d.toLocaleString()
  }, [])

  const lastAnalysis = useMemo(() => {
    if (!progress?.length) return '-'
    const dt = progress[0]?.created_at ? new Date(progress[0].created_at) : null
    if (!dt || Number.isNaN(dt.getTime())) return '-'
    return dt.toLocaleDateString()
  }, [progress])

  const analysisCount = useMemo(() => (progress?.length ? progress.length : 0), [progress])

  const averageReadiness = useMemo(() => {
    if (!progress?.length) return null
    const nums = progress
      .map((p) => Number(p?.readiness_score))
      .filter((n) => Number.isFinite(n))
    if (!nums.length) return null
    const avg = nums.reduce((a, b) => a + b, 0) / nums.length
    return Math.round(avg)
  }, [progress])

  const isSettingsDirty = useMemo(() => {
    const pName = profile?.name || ''
    const pEmail = profile?.email || ''
    return settingsName.trim() !== pName.trim() || settingsEmail.trim().toLowerCase() !== pEmail.trim().toLowerCase()
  }, [profile?.name, profile?.email, settingsName, settingsEmail])

  const saveSettings = async () => {
    if (!userId) return
    if (savingSettings) return
    if (!settingsName.trim() || !settingsEmail.trim()) {
      showToast('Name and email are required', 'warning')
      return
    }
    setSavingSettings(true)
    try {
      await api.updateProfile(userId, { name: settingsName.trim(), email: settingsEmail.trim() })
      setProfile((prev: any) => ({ ...prev, name: settingsName.trim(), email: settingsEmail.trim() }))
      localStorage.setItem('user_name', settingsName.trim())
      localStorage.setItem('user_email', settingsEmail.trim())
      showToast('Profile updated', 'success')
    } catch (e: any) {
      showToast(e?.message || 'Failed to update profile', 'error')
    } finally {
      setSavingSettings(false)
    }
  }

  const copyToClipboard = async (text: string, key: 'email' | 'userId') => {
    if (!text || text === '-') return

    try {
      if (navigator?.clipboard?.writeText) {
        await navigator.clipboard.writeText(text)
      } else {
        const el = document.createElement('textarea')
        el.value = text
        el.style.position = 'fixed'
        el.style.opacity = '0'
        document.body.appendChild(el)
        el.focus()
        el.select()
        document.execCommand('copy')
        document.body.removeChild(el)
      }
      setCopiedKey(key)
      window.setTimeout(() => setCopiedKey(null), 1200)
    } catch {
      setCopiedKey(null)
    }
  }

  useEffect(() => {
    const savedUserId = localStorage.getItem('user_id')
    setUserId(savedUserId)

    if (!savedUserId) {
      router.push('/?view=login', undefined, { shallow: true })
      return
    }

    let cancelled = false

    ;(async () => {
      try {
        setLoading(true)
        setError(null)
        const data = await api.getProfile(savedUserId)
        if (!cancelled) {
          setProfile(data)
          setSettingsName(data?.name || '')
          setSettingsEmail(data?.email || '')
        }

        if (!cancelled) {
          setResumeLoading(true)
          api
            .getLatestResume(savedUserId)
            .then((r: any) => {
              if (!cancelled) setLatestResume(r)
            })
            .catch(() => {
              if (!cancelled) setLatestResume(null)
            })
            .finally(() => {
              if (!cancelled) setResumeLoading(false)
            })

          setProgressLoading(true)
          setProgressError(null)
          api
            .getProgress(savedUserId)
            .then((payload: any) => {
              const list = Array.isArray(payload?.progress) ? payload.progress : []
              if (!cancelled) setProgress(list)
            })
            .catch((e: any) => {
              if (!cancelled) setProgressError(e?.message || 'Failed to load activity')
            })
            .finally(() => {
              if (!cancelled) setProgressLoading(false)
            })
        }
      } catch (e: any) {
        if (!cancelled) setError(e?.message || 'Failed to load profile')
      } finally {
        if (!cancelled) setLoading(false)
      }
    })()

    return () => {
      cancelled = true
    }
  }, [])

  return (
    <div className="relative">
      <div className="absolute inset-0 -z-10 bg-mesh" />
      <div className="absolute inset-x-0 top-0 -z-10 h-[420px] bg-gradient-to-b from-indigo-500/10 via-purple-500/5 to-transparent" />

      <div className="px-4 py-10 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-10">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-stone-200 bg-white/70 backdrop-blur-xl shadow-sm">
              <span className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_0_4px_rgba(16,185,129,0.12)]" />
              <span className="text-xs font-semibold tracking-wide text-stone-600 uppercase">Account</span>
            </div>
            <h1 className="mt-5 text-3xl md:text-5xl font-bold tracking-tight">
              <span className="gradient-text">My Profile</span>
            </h1>
            <p className="mt-3 text-stone-500 text-base md:text-lg font-light text-balance">
              Your personal details, security shortcuts, and account information.
            </p>
          </div>

          <div className="space-y-6">
            <div className="glass-card p-6 sm:p-8 md:p-10">
              <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
                <div className="flex items-center gap-5">
                  <div className="relative">
                    <div className="absolute -inset-2 rounded-[28px] bg-gradient-to-br from-indigo-500/30 via-purple-500/20 to-transparent blur-xl" />
                    <div className="relative w-24 h-24 rounded-3xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-xl shadow-indigo-500/25">
                      <span className="text-4xl font-bold text-white">
                        {profile?.name?.charAt(0).toUpperCase() || userId?.charAt(0).toUpperCase() || 'U'}
                      </span>
                    </div>
                  </div>
                  <div className="min-w-0">
                    <h2 className="text-2xl sm:text-3xl font-bold text-stone-900 tracking-tight truncate">
                      {displayName}
                    </h2>
                    <p className="mt-1 text-stone-500 font-light truncate">{profile?.email || userId || '-'}</p>
                    <div className="mt-3 inline-flex items-center gap-2 px-3 py-1 rounded-full bg-stone-100 border border-stone-200 text-stone-600 text-xs font-semibold">
                      <span className="inline-block w-1.5 h-1.5 rounded-full bg-indigo-500" />
                      Member since {memberSince}
                    </div>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                  <button
                    type="button"
                    onClick={() => copyToClipboard(displayEmail, 'email')}
                    disabled={loading || !!error || displayEmail === '-'}
                    className="
                      flex items-center justify-center gap-2 px-5 py-3 rounded-2xl
                      bg-white/70 hover:bg-white
                      border border-stone-200 hover:border-stone-300
                      text-stone-700 font-semibold
                      transition-all duration-300
                      disabled:opacity-60 disabled:cursor-not-allowed
                    "
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m2 8H7a2 2 0 01-2-2V6a2 2 0 012-2h7l5 5v11a2 2 0 01-2 2z" />
                    </svg>
                    <span className="text-sm">{copiedKey === 'email' ? 'Copied' : 'Copy email'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleLogout}
                    disabled={logoutLoading}
                    className="
                      flex items-center justify-center gap-2 px-6 py-3 rounded-2xl
                      bg-stone-900 hover:bg-stone-800 text-white font-semibold
                      transition-all duration-300 shadow-md hover:shadow-lg
                      disabled:opacity-70 disabled:cursor-not-allowed
                    "
                  >
                    {logoutLoading ? (
                      <span className="spinner" />
                    ) : (
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                      </svg>
                    )}
                    <span className="text-sm">Logout</span>
                  </button>
                </div>
              </div>
            </div>

            {loading && (
              <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
                {[0, 1, 2, 3].map((i) => (
                  <div key={i} className="p-7 bg-white rounded-2xl border border-stone-200/60 shadow-sm">
                    <div className="flex items-center gap-4 mb-5">
                      <div className="w-12 h-12 rounded-xl bg-stone-100 overflow-hidden relative">
                        <div className="absolute inset-0 shimmer" />
                      </div>
                      <div className="flex-1">
                        <div className="h-3 w-24 rounded bg-stone-100 overflow-hidden relative">
                          <div className="absolute inset-0 shimmer" />
                        </div>
                      </div>
                    </div>
                    <div className="h-7 w-3/4 rounded bg-stone-100 overflow-hidden relative ml-[64px]">
                      <div className="absolute inset-0 shimmer" />
                    </div>
                  </div>
                ))}
              </div>
            )}

            {!loading && error && (
              <div className="mt-10 p-6 sm:p-8 bg-red-50/60 border border-red-200 rounded-2xl flex flex-col sm:flex-row sm:items-center gap-5">
                <div className="w-14 h-14 bg-red-100 rounded-2xl flex items-center justify-center">
                  <svg className="w-7 h-7 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <div className="flex-1">
                  <p className="text-red-800 font-semibold">We couldn’t load your profile.</p>
                  <p className="text-red-700/90 font-medium mt-1">{error}</p>
                </div>
                <button
                  type="button"
                  onClick={() => window.location.reload()}
                  className="px-5 py-3 rounded-2xl bg-white/80 hover:bg-white border border-red-200 text-red-700 font-semibold transition-all duration-300"
                >
                  Retry
                </button>
              </div>
            )}

            {!loading && !error && (
              <div className="mt-12">
                <div className="h-px w-full bg-gradient-to-r from-transparent via-stone-200 to-transparent" />

                <div className="mt-10 grid grid-cols-1 xl:grid-cols-4 gap-6">
                  <div className="xl:col-span-3 p-7 bg-white rounded-2xl border border-stone-200/60 shadow-sm">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="text-xs uppercase tracking-wider text-stone-400 font-semibold">Activity & Usage</p>
                        <h3 className="mt-2 text-xl font-bold text-stone-900 tracking-tight">Your progress at a glance</h3>
                        <p className="mt-2 text-stone-500 font-light">Resume uploads, analysis history, and quick stats.</p>
                      </div>
                      <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-stone-100 border border-stone-200 text-stone-600 text-xs font-semibold">
                        <span className={`inline-block w-1.5 h-1.5 rounded-full ${progressError ? 'bg-red-500' : progressLoading ? 'bg-amber-500' : 'bg-emerald-500'}`} />
                        {progressError ? 'Limited' : progressLoading ? 'Loading' : 'Live'}
                      </div>
                    </div>

                    <div className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div className="p-5 rounded-2xl border border-stone-200 bg-stone-50">
                        <p className="text-xs uppercase tracking-wider text-stone-400 font-semibold">Analyses</p>
                        <p className="mt-2 text-3xl font-bold text-stone-900 tracking-tight">{progressLoading ? '—' : analysisCount}</p>
                        <p className="mt-2 text-sm text-stone-500">Last: {progressLoading ? '—' : lastAnalysis}</p>
                      </div>
                      <div className="p-5 rounded-2xl border border-stone-200 bg-stone-50">
                        <p className="text-xs uppercase tracking-wider text-stone-400 font-semibold">Avg readiness</p>
                        <p className="mt-2 text-3xl font-bold text-stone-900 tracking-tight">
                          {progressLoading ? '—' : averageReadiness === null ? '—' : `${averageReadiness}`}
                        </p>
                        <p className="mt-2 text-sm text-stone-500">Based on your analyses</p>
                      </div>
                      <div className="p-5 rounded-2xl border border-stone-200 bg-stone-50">
                        <p className="text-xs uppercase tracking-wider text-stone-400 font-semibold">Latest resume</p>
                        <p className="mt-2 text-lg font-semibold text-stone-900 tracking-tight truncate" title={latestResume?.filename || latestResume?.file_name || ''}>
                          {resumeLoading ? 'Loading…' : latestResume?.filename || latestResume?.file_name || '—'}
                        </p>
                        <p className="mt-2 text-sm text-stone-500">
                          {resumeLoading
                            ? '—'
                            : latestResume?.created_at
                              ? new Date(latestResume.created_at).toLocaleDateString()
                              : 'No uploads found'}
                        </p>
                      </div>
                    </div>

                    {progressError && <p className="mt-5 text-sm font-medium text-red-700">{progressError}</p>}

                    <div className="mt-8">
                      <div className="flex items-center justify-between gap-4">
                        <p className="text-xs uppercase tracking-wider text-stone-400 font-semibold">Recent analyses</p>
                        <p className="text-xs text-stone-500 font-semibold">Showing last 3</p>
                      </div>

                      <div className="mt-4 space-y-3">
                        {progressLoading ? (
                          <div className="p-4 rounded-2xl border border-stone-200 bg-stone-50">
                            <div className="h-4 w-56 rounded bg-stone-100 overflow-hidden relative">
                              <div className="absolute inset-0 shimmer" />
                            </div>
                            <div className="mt-3 h-3 w-40 rounded bg-stone-100 overflow-hidden relative">
                              <div className="absolute inset-0 shimmer" />
                            </div>
                          </div>
                        ) : !progress?.length ? (
                          <div className="p-5 rounded-2xl border border-stone-200 bg-stone-50">
                            <p className="text-sm font-semibold text-stone-900">No analyses yet</p>
                            <p className="mt-2 text-sm text-stone-500">Run your first analysis to see progress here.</p>
                          </div>
                        ) : (
                          (progress || []).slice(0, 3).map((p, idx) => (
                            <div key={`${p?.created_at || idx}`} className="p-5 rounded-2xl border border-stone-200 bg-stone-50">
                              <div className="flex items-start justify-between gap-4">
                                <div className="min-w-0">
                                  <p className="text-sm font-semibold text-stone-900 truncate" title={p?.target_role || ''}>
                                    {p?.target_role || 'Career Analysis'}
                                  </p>
                                  <p className="mt-1 text-xs text-stone-500 font-semibold">
                                    {p?.created_at ? new Date(p.created_at).toLocaleString() : '—'}
                                  </p>
                                </div>
                                <div className="shrink-0 inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-stone-200 text-stone-700 text-xs font-semibold">
                                  <span className="inline-block w-1.5 h-1.5 rounded-full bg-indigo-500" />
                                  {Number.isFinite(Number(p?.readiness_score)) ? `${Math.round(Number(p.readiness_score))}` : '—'}
                                </div>
                              </div>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="p-7 bg-white rounded-2xl border border-stone-200/60 shadow-sm">
                    <p className="text-xs uppercase tracking-wider text-stone-400 font-semibold">Security</p>
                    <h3 className="mt-2 text-xl font-bold text-stone-900 tracking-tight">Login & session</h3>

                    <div className="mt-6 space-y-4">
                      <div className="p-4 rounded-2xl border border-stone-200 bg-stone-50">
                        <p className="text-xs uppercase tracking-wider text-stone-400 font-semibold">Sign-in method</p>
                        <p className="mt-2 text-base font-semibold text-stone-900">{authProvider}</p>
                      </div>
                      <div className="p-4 rounded-2xl border border-stone-200 bg-stone-50">
                        <p className="text-xs uppercase tracking-wider text-stone-400 font-semibold">Last sign-in</p>
                        <p className="mt-2 text-sm font-semibold text-stone-900 break-words">{lastSignIn}</p>
                      </div>
                      <div className="p-4 rounded-2xl border border-stone-200 bg-stone-50">
                        <p className="text-xs uppercase tracking-wider text-stone-400 font-semibold">Password</p>
                        <p className="mt-2 text-sm font-semibold text-stone-900">
                          {authProvider === 'Google' ? 'Managed by Google' : 'Enabled'}
                        </p>
                        <p className="mt-2 text-xs text-stone-500 font-medium">
                          {authProvider === 'Google'
                            ? 'Use your Google account settings to change security preferences.'
                            : 'Password updates will be available once a change-password endpoint is added.'}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-6 p-7 bg-white rounded-2xl border border-stone-200/60 shadow-sm">
                  <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                    <div>
                      <p className="text-xs uppercase tracking-wider text-stone-400 font-semibold">Account settings</p>
                      <h3 className="mt-2 text-xl font-bold text-stone-900 tracking-tight">Update your details</h3>
                      <p className="mt-2 text-stone-500 font-light">Changes are saved to your account and reflected across the app.</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => {
                          setSettingsName(profile?.name || '')
                          setSettingsEmail(profile?.email || '')
                        }}
                        disabled={!isSettingsDirty || savingSettings}
                        className="px-5 py-3 rounded-2xl bg-white/80 hover:bg-white border border-stone-200 text-stone-700 font-semibold transition-all duration-300 disabled:opacity-60 disabled:cursor-not-allowed"
                      >
                        Reset
                      </button>
                      <button
                        type="button"
                        onClick={saveSettings}
                        disabled={!isSettingsDirty || savingSettings}
                        className="gradient-btn px-6 py-3 text-sm disabled:opacity-60"
                      >
                        {savingSettings ? 'Saving…' : 'Save changes'}
                      </button>
                    </div>
                  </div>

                  <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div>
                      <label className="block text-xs uppercase tracking-wider text-stone-400 font-semibold mb-2">Name</label>
                      <input
                        value={settingsName}
                        onChange={(e) => setSettingsName(e.target.value)}
                        className="modern-input"
                        placeholder="Your full name"
                      />
                    </div>
                    <div>
                      <label className="block text-xs uppercase tracking-wider text-stone-400 font-semibold mb-2">Email</label>
                      <input
                        value={settingsEmail}
                        onChange={(e) => setSettingsEmail(e.target.value)}
                        className="modern-input"
                        placeholder="you@example.com"
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
