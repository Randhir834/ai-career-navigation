import { useEffect, useMemo, useState } from 'react'
import api from '../../services/api'
import {
  calculateBreakdown,
  getChecklist,
  getJdInsights,
  getResumeText,
  type AtsComputed
} from './utils'
import { exportAtsPdf } from './pdf'
import {
  BreakdownSection,
  ChecklistSection,
  JobDescriptionSection,
  LinksSection,
  OverviewSection,
  RecommendationsSection,
  ResumePreviewSection,
  SnapshotSection,
  RoleKeywordsSection
} from './AtsSections'

export default function AtsPage() {
  const [resume, setResume] = useState<any>(null)
  const [computed, setComputed] = useState<AtsComputed | null>(null)
  const [score, setScore] = useState<number | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [jobDescription, setJobDescription] = useState<string>('')

  const [jobRoles, setJobRoles] = useState<{ name: string; category: string; skills_count: number }[]>([])
  const [selectedRole, setSelectedRole] = useState<string>('')
  const [roleLoading, setRoleLoading] = useState(false)
  const [roleError, setRoleError] = useState<string | null>(null)
  const [roleKeywords, setRoleKeywords] = useState<{ missing: string[]; present: string[] } | null>(null)

  useEffect(() => {
    const load = async () => {
      setLoading(true)
      setError(null)

      try {
        const userId = localStorage.getItem('user_id')
        const guestUploadCount = localStorage.getItem('guest_upload_count')

        if (!userId && (!guestUploadCount || parseInt(guestUploadCount) < 1)) {
          setResume(null)
          setComputed(null)
          setScore(null)
          setError('Please upload your resume first')
          return
        }

        const res = await api.getLatestResume(userId || 'guest')
        setResume(res?.data || null)
      } catch (e: any) {
        setResume(null)
        setComputed(null)
        setScore(null)
        const msg = (e?.message || '').toLowerCase()
        if (msg.includes('no resume found')) {
          setError('Please upload your resume first')
        } else {
          setError(e?.message || 'Failed to load ATS score')
        }
      } finally {
        setLoading(false)
      }
    }

    load()
  }, [])

  useEffect(() => {
    if (!resume) {
      setComputed(null)
      setScore(null)
      return
    }

    const c = calculateBreakdown(resume)
    setComputed(c)
    setScore(c.overall)
  }, [resume])

  useEffect(() => {
    const loadRoles = async () => {
      try {
        const res: { roles: { name: string; category: string; skills_count: number }[] } = await api.getJobRoles()
        setJobRoles(Array.isArray(res?.roles) ? res.roles : [])
      } catch {
        setJobRoles([])
      }
    }

    loadRoles()
  }, [])

  const jdInsights = useMemo(() => getJdInsights(jobDescription, resume), [jobDescription, resume])

  const checklist = useMemo(() => getChecklist(computed), [computed])

  const previewText = useMemo(() => {
    const text = getResumeText(resume)
    if (!text) return ''
    return text.trim()
  }, [resume])

  const onExport = () => {
    if (!computed) return

    exportAtsPdf({
      computed,
      selectedRole,
      roleKeywords,
      jobDescription,
      jdInsights
    })
  }

  const loadRoleInsights = async () => {
    setRoleError(null)
    setRoleKeywords(null)

    const userId = localStorage.getItem('user_id')
    if (!userId) {
      setRoleError('Sign in to get role-based keyword suggestions')
      return
    }

    if (!selectedRole) return

    setRoleLoading(true)
    try {
      const res = await api.analyzeCareer(userId, selectedRole)
      const present = Array.isArray(res?.data?.user_skills) ? res.data.user_skills : []
      const missing = Array.isArray(res?.data?.missing_skills) ? res.data.missing_skills : []
      setRoleKeywords({ present, missing })
    } catch (e: any) {
      setRoleError(e?.message || 'Failed to load role keyword suggestions')
    } finally {
      setRoleLoading(false)
    }
  }

  return (
    <div className="relative min-h-screen">
      <div className="absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-indigo-50 via-stone-50 to-stone-50" />
        <div className="absolute -top-32 -left-32 w-[520px] h-[520px] rounded-full bg-gradient-to-br from-indigo-200/60 to-purple-200/40 blur-3xl" />
        <div className="absolute top-32 -right-32 w-[520px] h-[520px] rounded-full bg-gradient-to-br from-emerald-200/40 to-sky-200/40 blur-3xl" />
        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[820px] h-[380px] rounded-full bg-gradient-to-r from-purple-200/30 via-indigo-200/20 to-teal-200/30 blur-3xl" />
      </div>

      <div className="px-4 py-10 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold mb-4 tracking-tight">
              <span className="gradient-text">ATS Score</span>
            </h1>
            <p className="text-stone-500 text-lg font-light max-w-2xl mx-auto">
              Full ATS ecosystem: score, breakdown, checklist, keywords and an exportable report
            </p>
          </div>

        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl flex items-center gap-3">
            <svg className="w-5 h-5 text-red-500 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            <p className="text-sm text-red-700">{error}</p>
          </div>
        )}

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-8 space-y-6">
              <OverviewSection
                loading={loading}
                score={score}
                computedReady={!!computed}
                onExport={onExport}
                error={error}
              />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <SnapshotSection loading={loading} score={score} signals={computed?.signals || null} />
                <RecommendationsSection
                  loading={loading}
                  score={score}
                  checklist={checklist}
                  jdInsights={jdInsights}
                  selectedRole={selectedRole}
                  roleKeywords={roleKeywords}
                />
              </div>

              <BreakdownSection loading={loading} computed={computed} />

              <ChecklistSection checklist={checklist} loading={loading} />
            </div>

            <div className="lg:col-span-4">
              <div className="space-y-6 lg:sticky lg:top-6">
                <JobDescriptionSection
                  loading={loading}
                  jobDescription={jobDescription}
                  onChange={setJobDescription}
                  jdInsights={jdInsights}
                />

                <RoleKeywordsSection
                  jobRoles={jobRoles}
                  selectedRole={selectedRole}
                  onSelectRole={(role) => {
                    setSelectedRole(role)
                    setRoleKeywords(null)
                    setRoleError(null)
                  }}
                  onLoad={loadRoleInsights}
                  roleLoading={roleLoading}
                  roleError={roleError}
                  roleKeywords={roleKeywords}
                />

                <LinksSection loading={loading} links={computed?.signals?.links || null} />

                <ResumePreviewSection loading={loading} previewText={previewText} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
