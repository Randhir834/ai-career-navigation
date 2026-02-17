export type ExtractedLinks = {
  all: string[]
  linkedin: string[]
  github: string[]
  portfolio: string[]
}

const normalizeUrl = (url: string) => {
  let u = url.trim()
  if (!u) return ''

  u = u.replace(/[).,;\]]+$/g, '')
  u = u.replace(/^\[(.*)\]$/g, '$1')

  if (/^https?:\/\//i.test(u)) return u
  if (/^www\./i.test(u)) return `https://${u}`
  if (/^[a-z0-9.-]+\.[a-z]{2,}(\/|$)/i.test(u)) return `https://${u}`
  return u
}

const uniq = (items: string[]) => {
  const seen = new Set<string>()
  const out: string[] = []
  for (const it of items) {
    const k = it.toLowerCase()
    if (!k) continue
    if (seen.has(k)) continue
    seen.add(k)
    out.push(it)
  }
  return out
}

export const extractLinksFromText = (text: string): ExtractedLinks => {
  const t = String(text || '')
  if (!t.trim()) return { all: [], linkedin: [], github: [], portfolio: [] }

  const candidates: string[] = []

  const urlRegex = /\b(?:https?:\/\/|www\.)[^\s<>"]+/gi
  const domainPathRegex = /\b(?:linkedin\.com\/[^\s<>"']+|github\.com\/[^\s<>"']+|gitlab\.com\/[^\s<>"']+|bitbucket\.org\/[^\s<>"']+|behance\.net\/[^\s<>"']+|dribbble\.com\/[^\s<>"']+|medium\.com\/[^\s<>"']+|dev\.to\/[^\s<>"']+)\b/gi

  for (const m of t.match(urlRegex) || []) candidates.push(m)
  for (const m of t.match(domainPathRegex) || []) candidates.push(m)

  const normalized = uniq(
    candidates
      .map((c) => normalizeUrl(c))
      .filter(Boolean)
      .filter((u) => !/^mailto:/i.test(u))
  )

  const linkedin = normalized.filter((u) => /linkedin\.com\//i.test(u))
  const github = normalized.filter((u) => /github\.com\//i.test(u))

  const portfolio = normalized.filter((u) => {
    if (/linkedin\.com\//i.test(u)) return false
    if (/github\.com\//i.test(u)) return false
    if (/^https?:\/\/[^\s/]+$/i.test(u)) return true
    if (/\.(pdf|doc|docx|png|jpg|jpeg)$/i.test(u)) return false
    return true
  })

  return {
    all: normalized,
    linkedin,
    github,
    portfolio
  }
}

export default function AtsLinkUtilsPage() {
  return null
}
