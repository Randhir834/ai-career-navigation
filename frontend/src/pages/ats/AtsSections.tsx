import type { BreakdownKey } from './utils'
import { breakdownLabels, getScoreColor, scoreLabel } from './utils'
import type { ReactNode } from 'react'

function SkeletonBar(props: { className?: string }) {
  return <div className={`animate-pulse rounded-lg bg-stone-100 ${props.className || ''}`} />
}

function PlaceholderPill(props: { children: ReactNode }) {
  return (
    <span className="px-4 py-2 bg-stone-50 text-stone-400 text-sm rounded-xl font-medium border border-stone-200/60">
      {props.children}
    </span>
  )
}

export default function AtsSectionsPage() {
  return null
}

export function LinksSection(props: {
  loading: boolean
  links: { all: string[]; linkedin: string[]; github: string[]; portfolio: string[] } | null
}) {
  const { loading, links } = props
  const all = links?.all || []
  const linkedin = links?.linkedin || []
  const github = links?.github || []
  const portfolio = links?.portfolio || []

  const other = all.filter((u) => !linkedin.includes(u) && !github.includes(u) && !portfolio.includes(u))

  return (
    <div className="glass-card p-8">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-xl bg-violet-50 flex items-center justify-center border border-violet-100">
          <svg className="w-5 h-5 text-violet-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M10 13a5 5 0 007.07 0l1.42-1.42a5 5 0 00-7.07-7.07L10.5 4.43m3 6.14a5 5 0 01-7.07 0L5 9.15a5 5 0 017.07-7.07L13.5 3.5"
            />
          </svg>
        </div>
        <div>
          <h3 className="text-xl font-semibold text-stone-900 tracking-tight">Links Detected</h3>
          <p className="text-sm text-stone-500">We scan your resume text for LinkedIn, GitHub and portfolio links</p>
        </div>
      </div>

      <div className="space-y-4">
        <div className="p-5 bg-white rounded-2xl border border-stone-200/60 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm font-semibold text-stone-900">Total links</p>
            <p className="text-sm font-semibold text-stone-600">{loading ? '—' : String(all.length)}</p>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-3">
            <div className="p-4 bg-stone-50 rounded-xl border border-stone-200/60">
              <p className="text-xs text-stone-400 uppercase tracking-wider font-medium">LinkedIn</p>
              <p className="text-lg font-semibold text-stone-900 mt-2">{loading ? '—' : String(linkedin.length)}</p>
            </div>
            <div className="p-4 bg-stone-50 rounded-xl border border-stone-200/60">
              <p className="text-xs text-stone-400 uppercase tracking-wider font-medium">GitHub</p>
              <p className="text-lg font-semibold text-stone-900 mt-2">{loading ? '—' : String(github.length)}</p>
            </div>
            <div className="p-4 bg-stone-50 rounded-xl border border-stone-200/60">
              <p className="text-xs text-stone-400 uppercase tracking-wider font-medium">Portfolio</p>
              <p className="text-lg font-semibold text-stone-900 mt-2">{loading ? '—' : String(portfolio.length)}</p>
            </div>
            <div className="p-4 bg-stone-50 rounded-xl border border-stone-200/60">
              <p className="text-xs text-stone-400 uppercase tracking-wider font-medium">Other</p>
              <p className="text-lg font-semibold text-stone-900 mt-2">{loading ? '—' : String(other.length)}</p>
            </div>
          </div>
        </div>

        <div className="p-5 bg-white rounded-2xl border border-stone-200/60 shadow-sm">
          <p className="text-xs text-stone-400 uppercase tracking-wider mb-3 font-medium">Preview</p>
          {loading ? (
            <div className="space-y-2">
              <SkeletonBar className="h-4 w-full" />
              <SkeletonBar className="h-4 w-10/12" />
              <SkeletonBar className="h-4 w-9/12" />
            </div>
          ) : all.length ? (
            <div className="flex flex-wrap gap-2">
              {all.slice(0, 8).map((u) => (
                <LinkPill key={u} href={u} />
              ))}
            </div>
          ) : (
            <p className="text-sm text-stone-500">No links detected yet. If your resume includes URLs, try writing them as full links.</p>
          )}
        </div>
      </div>
    </div>
  )
}

function LinkPill(props: { href: string; label?: string }) {
  const { href, label } = props
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className="px-4 py-2 bg-white text-stone-700 text-sm rounded-xl font-semibold border border-stone-200/60 shadow-sm hover:border-indigo-200 hover:text-indigo-700 transition-colors max-w-full truncate"
      title={href}
    >
      {label || href}
    </a>
  )
}

export function OverviewSection(props: {
  loading: boolean
  score: number | null
  computedReady: boolean
  onExport: () => void
  error?: string | null
}) {
  const { loading, score, computedReady, onExport, error } = props

  return (
    <div className="glass-card p-8">
      <div className="flex items-center justify-between gap-6 flex-wrap">
        <div className="flex items-center gap-3">
          <div
            className={`w-12 h-12 rounded-xl bg-gradient-to-br ${getScoreColor(score ?? 0)} flex items-center justify-center flex-shrink-0 shadow-lg shadow-indigo-500/20`}
          >
            <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
              />
            </svg>
          </div>
          <div>
            <h3 className="text-xl font-semibold text-stone-900 tracking-tight">Overall ATS Score</h3>
            <p className="text-sm text-stone-500">{loading ? '' : score !== null ? scoreLabel(score) : ''}</p>
          </div>
        </div>

        <button
          type="button"
          disabled={loading || !computedReady}
          onClick={onExport}
          className="gradient-btn px-6 py-2.5 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Export PDF Report
        </button>
      </div>

      {!loading && !computedReady && !error && (
        <div className="mt-5 p-4 bg-amber-50 border border-amber-200 rounded-xl">
          <p className="text-sm text-amber-800">
            Upload a resume first to generate your ATS ecosystem insights.
          </p>
        </div>
      )}

      <div className="mt-6 p-6 bg-gradient-to-r from-stone-50 to-white rounded-xl border border-stone-200/60">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div>
            <p className="text-sm text-stone-500 uppercase tracking-wider font-medium mb-2">Your Resume Score</p>
            <div className="flex items-baseline gap-3">
              <p className="text-5xl font-bold gradient-text">{loading ? '—' : score ?? '—'}</p>
              <span className="text-2xl text-stone-400">%</span>
            </div>
          </div>

          <div className="flex-1 md:max-w-md">
            <div className="w-full h-4 bg-stone-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full shadow-sm"
                style={{ width: `${loading ? 0 : Math.max(0, Math.min(100, score ?? 0))}%` }}
              />
            </div>
            <p className="text-sm text-stone-400 mt-3 text-right">{loading ? '' : score !== null ? scoreLabel(score) : ''}</p>
          </div>
        </div>
      </div>
    </div>
  )
}

export function BreakdownSection(props: {
  loading: boolean
  computed: { breakdown: Record<BreakdownKey, number> } | null
}) {
  const { loading, computed } = props

  return (
    <div className="glass-card p-8">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-xl bg-indigo-50 flex items-center justify-center border border-indigo-100">
          <svg className="w-5 h-5 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
            />
          </svg>
        </div>
        <h3 className="text-xl font-semibold text-stone-900 tracking-tight">Detailed Breakdown</h3>
      </div>

      <div className="space-y-4">
        {(Object.keys(breakdownLabels) as BreakdownKey[]).map((key) => (
          <div key={key} className="p-5 bg-white rounded-2xl border border-stone-200/60 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <p className="text-sm font-semibold text-stone-900">{breakdownLabels[key]}</p>
              <p className="text-sm font-semibold text-stone-600">
                {loading ? '...' : !computed ? '—' : `${computed.breakdown[key]}%`}
              </p>
            </div>
            <div className="w-full h-3 bg-stone-100 rounded-full overflow-hidden">
              {loading ? (
                <div className="h-full w-2/3 bg-stone-200 rounded-full animate-pulse" />
              ) : (
                <div
                  className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full"
                  style={{ width: `${!computed ? 0 : computed.breakdown[key]}%` }}
                />
              )}
            </div>
          </div>
        ))}
      </div>

      {!loading && !computed && (
        <div className="mt-5 p-5 bg-stone-50 rounded-2xl border border-stone-200/60">
          <p className="text-sm text-stone-600 font-medium">What this means</p>
          <p className="text-sm text-stone-500 mt-1">
            Once a resume is uploaded, you’ll see sub-scores with suggestions for improving each ATS factor.
          </p>
        </div>
      )}
    </div>
  )
}

export function ChecklistSection(props: {
  checklist: { label: string; ok: boolean; hint: string }[]
  loading?: boolean
}) {
  const { checklist, loading } = props

  return (
    <div className="glass-card p-8">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center border border-emerald-100">
          <svg className="w-5 h-5 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <h3 className="text-xl font-semibold text-stone-900 tracking-tight">ATS Checklist</h3>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div key={idx} className="p-5 bg-white rounded-2xl border border-stone-200/60 shadow-sm">
              <div className="flex items-start gap-3">
                <SkeletonBar className="w-9 h-9 rounded-xl" />
                <div className="flex-1">
                  <SkeletonBar className="h-4 w-3/4" />
                  <SkeletonBar className="h-3 w-full mt-2" />
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {checklist.map((item) => (
            <div key={item.label} className="p-5 bg-white rounded-2xl border border-stone-200/60 shadow-sm">
              <div className="flex items-start gap-3">
                <div
                  className={`w-9 h-9 rounded-xl flex items-center justify-center border ${
                    item.ok ? 'bg-emerald-50 border-emerald-100' : 'bg-amber-50 border-amber-100'
                  }`}
                >
                  <svg
                    className={`w-5 h-5 ${item.ok ? 'text-emerald-600' : 'text-amber-600'}`}
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    {item.ok ? (
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    ) : (
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                      />
                    )}
                  </svg>
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-stone-900">{item.label}</p>
                  {!item.ok && <p className="text-xs text-stone-500 mt-1">{item.hint}</p>}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export function SnapshotSection(props: {
  loading: boolean
  score: number | null
  signals: {
    hasEmail: boolean
    hasPhone: boolean
    hasLinkedIn: boolean
    hasGithub: boolean
    hasSections: boolean
    bulletCount: number
    wordCount: number
  } | null
}) {
  const { loading, score, signals } = props

  const items = [
    {
      label: 'Word count',
      value: loading ? '—' : signals ? String(signals.wordCount) : '—'
    },
    {
      label: 'Bullets',
      value: loading ? '—' : signals ? String(signals.bulletCount) : '—'
    },
    {
      label: 'Sections',
      value: loading ? '—' : signals ? (signals.hasSections ? 'Detected' : 'Missing') : '—'
    },
    {
      label: 'Contact',
      value:
        loading
          ? '—'
          : signals
            ? `${signals.hasEmail ? 'Email' : '—'} · ${signals.hasPhone ? 'Phone' : '—'}`
            : '—'
    }
  ]

  return (
    <div className="glass-card p-8">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-xl bg-stone-100 flex items-center justify-center border border-stone-200">
          <svg className="w-5 h-5 text-stone-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M4 6h16M4 12h16M4 18h16"
            />
          </svg>
        </div>
        <div>
          <h3 className="text-xl font-semibold text-stone-900 tracking-tight">Resume Snapshot</h3>
          <p className="text-sm text-stone-500">Quick stats to confirm your resume is ATS-ready</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        {items.map((it) => (
          <div key={it.label} className="p-5 bg-white rounded-2xl border border-stone-200/60 shadow-sm">
            <p className="text-xs text-stone-400 uppercase tracking-wider font-medium">{it.label}</p>
            <p className="text-lg font-semibold text-stone-900 mt-2">{it.value}</p>
          </div>
        ))}
      </div>

      {!loading && score !== null && (
        <div className="mt-5 p-5 bg-stone-50 rounded-2xl border border-stone-200/60">
          <p className="text-sm text-stone-600 font-medium">Tip</p>
          <p className="text-sm text-stone-500 mt-1">
            Aim for strong keywords + clean sections. Paste a Job Description on the right to see missing keywords.
          </p>
        </div>
      )}
    </div>
  )
}

export function RecommendationsSection(props: {
  loading: boolean
  score: number | null
  checklist: { label: string; ok: boolean; hint: string }[]
  jdInsights: { matchScore: number; present: string[]; missing: string[]; keywordCount: number } | null
  selectedRole: string
  roleKeywords: { missing: string[]; present: string[] } | null
}) {
  const { loading, score, checklist, jdInsights, selectedRole, roleKeywords } = props

  const fixes = checklist.filter((c) => !c.ok).slice(0, 4)
  const jdMissing = jdInsights?.missing?.slice(0, 6) || []
  const roleMissing = roleKeywords?.missing?.slice(0, 6) || []

  return (
    <div className="glass-card p-8">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-xl bg-indigo-50 flex items-center justify-center border border-indigo-100">
          <svg className="w-5 h-5 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
        </div>
        <div>
          <h3 className="text-xl font-semibold text-stone-900 tracking-tight">Quick Recommendations</h3>
          <p className="text-sm text-stone-500">High-impact fixes to improve your score faster</p>
        </div>
      </div>

      {loading ? (
        <div className="space-y-3">
          <SkeletonBar className="h-4 w-full" />
          <SkeletonBar className="h-4 w-11/12" />
          <SkeletonBar className="h-4 w-10/12" />
          <SkeletonBar className="h-4 w-9/12" />
        </div>
      ) : score === null ? (
        <div className="p-5 bg-stone-50 rounded-2xl border border-stone-200/60">
          <p className="text-sm text-stone-600 font-medium">No data yet</p>
          <p className="text-sm text-stone-500 mt-1">Upload a resume to see personalized recommendations here.</p>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="p-5 bg-white rounded-2xl border border-stone-200/60 shadow-sm">
            <p className="text-xs text-stone-400 uppercase tracking-wider mb-3 font-medium">Top fixes</p>
            {fixes.length ? (
              <div className="space-y-2">
                {fixes.map((f) => (
                  <div key={f.label} className="flex items-start gap-3">
                    <span className="mt-1 w-2 h-2 rounded-full bg-amber-500 flex-shrink-0" />
                    <div>
                      <p className="text-sm font-semibold text-stone-900">{f.label}</p>
                      <p className="text-xs text-stone-500 mt-0.5">{f.hint}</p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-stone-500">Your checklist looks strong. Next, optimize for a specific role/JD.</p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4">
            <div className="p-5 bg-white rounded-2xl border border-stone-200/60 shadow-sm">
              <p className="text-xs text-stone-400 uppercase tracking-wider mb-3 font-medium">Job description keywords</p>
              {jdInsights ? (
                <div className="flex flex-wrap gap-2">
                  {jdMissing.length ? jdMissing.map((k, idx) => <PlaceholderPill key={idx}>{k}</PlaceholderPill>) : <span className="text-sm text-stone-500">No missing JD keywords</span>}
                </div>
              ) : (
                <p className="text-sm text-stone-500">Paste a job description to get a JD match score and missing keywords.</p>
              )}
            </div>

            <div className="p-5 bg-white rounded-2xl border border-stone-200/60 shadow-sm">
              <p className="text-xs text-stone-400 uppercase tracking-wider mb-3 font-medium">Role-based keywords</p>
              {selectedRole ? (
                roleKeywords ? (
                  <div className="flex flex-wrap gap-2">
                    {roleMissing.length ? roleMissing.map((k, idx) => <PlaceholderPill key={idx}>{k}</PlaceholderPill>) : <span className="text-sm text-stone-500">No missing role keywords</span>}
                  </div>
                ) : (
                  <p className="text-sm text-stone-500">Click “Get Keyword Suggestions” to load role-based missing keywords.</p>
                )
              ) : (
                <p className="text-sm text-stone-500">Select a target role to get tailored keyword suggestions.</p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export function JobDescriptionSection(props: {
  loading: boolean
  jobDescription: string
  onChange: (value: string) => void
  jdInsights: { matchScore: number; present: string[]; missing: string[]; keywordCount: number } | null
}) {
  const { loading, jobDescription, onChange, jdInsights } = props

  return (
    <div className="glass-card p-8">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-xl bg-sky-50 flex items-center justify-center border border-sky-100">
          <svg className="w-5 h-5 text-sky-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h6l4 4v12a2 2 0 01-2 2z"
            />
          </svg>
        </div>
        <h3 className="text-xl font-semibold text-stone-900 tracking-tight">Job Description Check</h3>
      </div>

      <div className="space-y-4">
        <div>
          <label className="block text-sm font-semibold text-stone-900 mb-2">Paste job description</label>
          <textarea
            value={jobDescription}
            onChange={(e) => onChange(e.target.value)}
            rows={8}
            placeholder="Paste the job description here to check resume match and missing keywords..."
            className="w-full px-4 py-3 rounded-xl border border-stone-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 transition-all text-stone-900 resize-y"
          />
          <p className="text-xs text-stone-400 mt-2">This check runs locally (no upload). It compares JD keywords vs your resume text.</p>
        </div>

        {jobDescription.trim() && (
          <div className="p-5 bg-white rounded-2xl border border-stone-200/60 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <p className="text-sm font-semibold text-stone-900">JD Match Score</p>
              <p className="text-sm font-semibold text-stone-600">
                {loading || !jdInsights ? '—' : `${jdInsights.matchScore}%`}
              </p>
            </div>
            <div className="w-full h-3 bg-stone-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-sky-500 to-indigo-500 rounded-full"
                style={{
                  width: `${loading || !jdInsights ? 0 : Math.max(0, Math.min(100, jdInsights.matchScore))}%`
                }}
              />
            </div>
            <p className="text-xs text-stone-400 mt-3">Based on top JD keywords matched in your resume.</p>
          </div>
        )}

        {jdInsights && (
          <div className="space-y-4">
            <div className="p-5 bg-white rounded-2xl border border-stone-200/60 shadow-sm">
              <p className="text-xs text-stone-400 uppercase tracking-wider mb-3 font-medium">Missing from resume</p>
              <div className="flex flex-wrap gap-2">
                {jdInsights.missing.length ? (
                  jdInsights.missing.slice(0, 18).map((k, idx) => (
                    <span
                      key={idx}
                      className="px-4 py-2 bg-rose-50 text-rose-700 text-sm rounded-xl font-medium border border-rose-100/50"
                    >
                      {k}
                    </span>
                  ))
                ) : (
                  <span className="text-sm text-stone-500">No missing JD keywords detected</span>
                )}
              </div>
            </div>

            <div className="p-5 bg-white rounded-2xl border border-stone-200/60 shadow-sm">
              <p className="text-xs text-stone-400 uppercase tracking-wider mb-3 font-medium">Already present</p>
              <div className="flex flex-wrap gap-2">
                {jdInsights.present.length ? (
                  jdInsights.present.slice(0, 18).map((k, idx) => (
                    <span
                      key={idx}
                      className="px-4 py-2 bg-emerald-50 text-emerald-700 text-sm rounded-xl font-medium border border-emerald-100/50"
                    >
                      {k}
                    </span>
                  ))
                ) : (
                  <span className="text-sm text-stone-500">No JD keywords found in resume</span>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export function RoleKeywordsSection(props: {
  jobRoles: { name: string; category: string; skills_count: number }[]
  selectedRole: string
  onSelectRole: (role: string) => void
  onLoad: () => void
  roleLoading: boolean
  roleError: string | null
  roleKeywords: { missing: string[]; present: string[] } | null
}) {
  const { jobRoles, selectedRole, onSelectRole, onLoad, roleLoading, roleError, roleKeywords } = props

  return (
    <div className="glass-card p-8">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-xl bg-purple-50 flex items-center justify-center border border-purple-100">
          <svg className="w-5 h-5 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
          </svg>
        </div>
        <h3 className="text-xl font-semibold text-stone-900 tracking-tight">Missing Keywords</h3>
      </div>

      <div className="space-y-4">
        <div>
          <label className="block text-sm font-semibold text-stone-900 mb-2">Target role</label>
          <select
            value={selectedRole}
            onChange={(e) => onSelectRole(e.target.value)}
            className="w-full px-4 py-3 rounded-xl border border-stone-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 transition-all text-stone-900"
          >
            <option value="">Select a role</option>
            {jobRoles.map((r) => (
              <option key={r.name} value={r.name}>
                {r.name}
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          onClick={onLoad}
          disabled={!selectedRole || roleLoading}
          className="w-full gradient-btn py-3 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {roleLoading ? 'Loading...' : 'Get Keyword Suggestions'}
        </button>

        {roleError && (
          <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl">
            <p className="text-sm text-amber-800">{roleError}</p>
          </div>
        )}

        {!roleError && !roleKeywords && !roleLoading && (
          <div className="p-5 bg-stone-50 rounded-2xl border border-stone-200/60">
            <p className="text-sm text-stone-600 font-medium">How to use</p>
            <p className="text-sm text-stone-500 mt-1">
              Select a role and click the button to see missing keywords. This is more accurate for logged-in users.
            </p>
          </div>
        )}

        {roleKeywords && (
          <div className="space-y-4">
            <div className="p-5 bg-white rounded-2xl border border-stone-200/60 shadow-sm">
              <p className="text-xs text-stone-400 uppercase tracking-wider mb-3 font-medium">Missing keywords</p>
              <div className="flex flex-wrap gap-2">
                {roleKeywords.missing.length ? (
                  roleKeywords.missing.slice(0, 18).map((k, idx) => (
                    <span
                      key={idx}
                      className="px-4 py-2 bg-amber-50 text-amber-700 text-sm rounded-xl font-medium border border-amber-100/50"
                    >
                      {k}
                    </span>
                  ))
                ) : (
                  <span className="text-sm text-stone-500">No missing keywords detected</span>
                )}
              </div>
            </div>

            <div className="p-5 bg-white rounded-2xl border border-stone-200/60 shadow-sm">
              <p className="text-xs text-stone-400 uppercase tracking-wider mb-3 font-medium">Already present</p>
              <div className="flex flex-wrap gap-2">
                {roleKeywords.present.length ? (
                  roleKeywords.present.slice(0, 18).map((k, idx) => (
                    <span
                      key={idx}
                      className="px-4 py-2 bg-emerald-50 text-emerald-700 text-sm rounded-xl font-medium border border-emerald-100/50"
                    >
                      {k}
                    </span>
                  ))
                ) : (
                  <span className="text-sm text-stone-500">No skills detected</span>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export function ResumePreviewSection(props: {
  loading: boolean
  previewText: string
}) {
  const { loading, previewText } = props

  return (
    <div className="glass-card p-8">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-xl bg-stone-100 flex items-center justify-center border border-stone-200">
          <svg className="w-5 h-5 text-stone-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M19 21H5a2 2 0 01-2-2V5a2 2 0 012-2h7l7 7v9a2 2 0 01-2 2z"
            />
          </svg>
        </div>
        <h3 className="text-xl font-semibold text-stone-900 tracking-tight">Resume Preview</h3>
      </div>

      <div className="p-5 bg-white rounded-2xl border border-stone-200/60 shadow-sm">
        {loading ? (
          <p className="text-sm text-stone-500">Loading...</p>
        ) : previewText ? (
          <pre className="whitespace-pre-wrap break-words text-sm text-stone-700 leading-relaxed max-h-[520px] overflow-y-auto">
            {previewText}
          </pre>
        ) : (
          <p className="text-sm text-stone-500">No preview available yet. Upload a resume to see parsed text here.</p>
        )}
      </div>
    </div>
  )
}
