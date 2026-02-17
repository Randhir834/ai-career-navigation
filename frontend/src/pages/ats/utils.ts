import { extractLinksFromText } from './linkUtils'

export type BreakdownKey = 'formatting' | 'keywords' | 'experience' | 'skills' | 'completeness'

type Signals = {
  hasEmail: boolean
  hasPhone: boolean
  hasLinkedIn: boolean
  hasGithub: boolean
  links: {
    all: string[]
    linkedin: string[]
    github: string[]
    portfolio: string[]
  }
  hasSections: boolean
  bulletCount: number
  wordCount: number
}

export type AtsComputed = {
  overall: number
  breakdown: Record<BreakdownKey, number>
  signals: Signals
}

export const getResumeText = (data: any) => {
  if (typeof data?.raw_text === 'string') return data.raw_text
  if (typeof data?.text === 'string') return data.text
  return ''
}

export const normalizeWords = (text: string) =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9+.#\s-]/g, ' ')
    .split(/\s+/)
    .filter(Boolean)

export const tokenizeKeywords = (text: string) => {
  const stop = new Set([
    'the',
    'and',
    'or',
    'to',
    'of',
    'in',
    'a',
    'an',
    'for',
    'with',
    'on',
    'at',
    'by',
    'as',
    'is',
    'are',
    'be',
    'from',
    'this',
    'that',
    'we',
    'you',
    'your',
    'our',
    'their',
    'they',
    'will',
    'can',
    'may',
    'should',
    'must',
    'have',
    'has',
    'had',
    'not',
    'it'
  ])

  const words = normalizeWords(text)
    .filter((w) => w.length >= 3)
    .filter((w) => !stop.has(w))

  const freq = new Map<string, number>()
  for (const w of words) freq.set(w, (freq.get(w) || 0) + 1)

  return Array.from(freq.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 30)
    .map(([w]) => w)
}

export const calculateBreakdown = (data: any): AtsComputed => {
  const text = getResumeText(data)
  const words = normalizeWords(text)
  const wordCount = words.length

  const skillsCount = Array.isArray(data?.skills) ? data.skills.length : 0
  const experienceYears = Number(data?.experience_years || 0)

  const hasEmail = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i.test(text)
  const hasPhone = /(\+?\d{1,3}[-.\s]?)?(\(?\d{3}\)?[-.\s]?)?\d{3}[-.\s]?\d{4}/.test(text)
  const links = extractLinksFromText(text)
  const hasLinkedIn = links.linkedin.length > 0
  const hasGithub = links.github.length > 0 || links.portfolio.length > 0

  const bulletCount = (text.match(/(^|\n)\s*[-•*]\s+/g) || []).length
  const hasSections = /(experience|education|skills|projects|summary|objective)/i.test(text)

  const formatting = Math.max(
    0,
    Math.min(
      100,
      Math.round(
        25 +
          (bulletCount >= 8 ? 20 : bulletCount >= 3 ? 12 : 4) +
          (hasSections ? 20 : 0) +
          (wordCount >= 250 ? 20 : wordCount >= 150 ? 12 : 4) +
          (wordCount <= 1200 ? 15 : 6)
      )
    )
  )

  const keywords = Math.max(
    0,
    Math.min(100, Math.round(20 + Math.min(skillsCount * 4, 60) + (wordCount >= 250 ? 15 : 6)))
  )

  const experience = Math.max(0, Math.min(100, Math.round(20 + Math.min(experienceYears * 10, 80))))

  const skills = Math.max(0, Math.min(100, Math.round(25 + Math.min(skillsCount * 5, 75))))

  const completeness = Math.max(
    0,
    Math.min(
      100,
      Math.round(
        20 +
          (hasEmail ? 20 : 0) +
          (hasPhone ? 20 : 0) +
          (hasLinkedIn ? 20 : 0) +
          (hasGithub ? 10 : 0) +
          (hasSections ? 10 : 0)
      )
    )
  )

  const overall = Math.max(
    0,
    Math.min(100, Math.round(0.22 * formatting + 0.26 * keywords + 0.22 * experience + 0.2 * skills + 0.1 * completeness))
  )

  return {
    overall,
    breakdown: { formatting, keywords, experience, skills, completeness },
    signals: {
      hasEmail,
      hasPhone,
      hasLinkedIn,
      hasGithub,
      links,
      hasSections,
      bulletCount,
      wordCount
    }
  }
}

export const getScoreColor = (value: number) => {
  if (value >= 70) return 'from-emerald-500 to-teal-600'
  if (value >= 40) return 'from-amber-500 to-orange-600'
  return 'from-rose-500 to-red-600'
}

export const scoreLabel = (value: number) => {
  if (value >= 70) return 'Excellent'
  if (value >= 40) return 'Good'
  return 'Needs Improvement'
}

export const breakdownLabels: Record<BreakdownKey, string> = {
  formatting: 'Formatting',
  keywords: 'Keywords',
  experience: 'Experience',
  skills: 'Skills',
  completeness: 'Completeness'
}

export const getChecklist = (computed: AtsComputed | null) => {
  if (!computed) return [] as { label: string; ok: boolean; hint: string }[]

  return [
    { label: 'Email address detected', ok: computed.signals.hasEmail, hint: 'Add a professional email in the header.' },
    { label: 'Phone number detected', ok: computed.signals.hasPhone, hint: 'Add a reachable phone number in the header.' },
    { label: 'LinkedIn link detected', ok: computed.signals.hasLinkedIn, hint: 'Add your LinkedIn profile link.' },
    { label: 'GitHub/portfolio link detected', ok: computed.signals.hasGithub, hint: 'Add a GitHub or portfolio link if relevant.' },
    { label: 'Common resume sections detected', ok: computed.signals.hasSections, hint: 'Add clear sections like Experience, Skills, Education.' },
    { label: 'Bullet points used', ok: computed.signals.bulletCount >= 3, hint: 'Use bullet points for responsibilities and achievements.' },
    { label: 'Adequate length', ok: computed.signals.wordCount >= 150, hint: 'Add more detail to better reflect impact and scope.' },
    { label: 'Not too long', ok: computed.signals.wordCount <= 1200, hint: 'Consider shortening to keep it scannable.' }
  ]
}

export const getJdInsights = (jobDescription: string, resume: any) => {
  const jd = jobDescription.trim()
  if (!jd) return null

  const resumeText = getResumeText(resume)
  const resumeWords = new Set(normalizeWords(resumeText))
  const jdKeywords = tokenizeKeywords(jd)

  const present: string[] = []
  const missing: string[] = []

  jdKeywords.forEach((k) => {
    if (resumeWords.has(k.toLowerCase())) present.push(k)
    else missing.push(k)
  })

  const matchScore = jdKeywords.length ? Math.round((present.length / jdKeywords.length) * 100) : 0

  return {
    matchScore,
    present,
    missing,
    keywordCount: jdKeywords.length
  }
}

export default function AtsUtilsPage() {
  return null
}
