import jsPDF from 'jspdf'
import type { AtsComputed } from './utils'

export const exportAtsPdf = (params: {
  computed: AtsComputed
  selectedRole: string
  roleKeywords: { missing: string[]; present: string[] } | null
  jobDescription: string
  jdInsights: { matchScore: number; present: string[]; missing: string[]; keywordCount: number } | null
}) => {
  const { computed, selectedRole, roleKeywords, jobDescription, jdInsights } = params

  const doc = new jsPDF()

  doc.setFontSize(18)
  doc.text('ATS Report', 105, 18, { align: 'center' })

  doc.setFontSize(12)
  doc.text(`Overall ATS Score: ${computed.overall}%`, 20, 32)
  doc.text(`Formatting: ${computed.breakdown.formatting}%`, 20, 40)
  doc.text(`Keywords: ${computed.breakdown.keywords}%`, 20, 47)
  doc.text(`Experience: ${computed.breakdown.experience}%`, 20, 54)
  doc.text(`Skills: ${computed.breakdown.skills}%`, 20, 61)
  doc.text(`Completeness: ${computed.breakdown.completeness}%`, 20, 68)

  doc.text('Checklist:', 20, 80)
  const checklistLines = [
    `Email: ${computed.signals.hasEmail ? 'Yes' : 'No'}`,
    `Phone: ${computed.signals.hasPhone ? 'Yes' : 'No'}`,
    `LinkedIn: ${computed.signals.hasLinkedIn ? 'Yes' : 'No'}`,
    `GitHub: ${computed.signals.hasGithub ? 'Yes' : 'No'}`,
    `Sections present: ${computed.signals.hasSections ? 'Yes' : 'No'}`,
    `Word count: ${computed.signals.wordCount}`,
    `Bullets: ${computed.signals.bulletCount}`
  ]

  let y = 88
  checklistLines.forEach((line) => {
    doc.text(`- ${line}`, 22, y)
    y += 6
  })

  if (selectedRole && roleKeywords) {
    y += 4
    doc.text(`Target role: ${selectedRole}`, 20, y)
    y += 8
    doc.text('Missing keywords:', 20, y)
    y += 6
    const missing = roleKeywords.missing.slice(0, 25)
    const missingText = missing.length ? missing.join(', ') : 'None'
    const missingLines = doc.splitTextToSize(missingText, 170)
    missingLines.forEach((line: string) => {
      doc.text(line, 20, y)
      y += 5
    })
  }

  if (jobDescription.trim() && jdInsights) {
    y += 6
    doc.text('Job Description Match:', 20, y)
    y += 6
    doc.text(`JD Match Score: ${jdInsights.matchScore}%`, 20, y)
    y += 7
    doc.text('Missing JD keywords:', 20, y)
    y += 6
    const missingJd = jdInsights.missing.slice(0, 25)
    const missingJdText = missingJd.length ? missingJd.join(', ') : 'None'
    const missingJdLines = doc.splitTextToSize(missingJdText, 170)
    missingJdLines.forEach((line: string) => {
      doc.text(line, 20, y)
      y += 5
    })
  }

  doc.save('ATS_Report.pdf')
}

export default function AtsPdfPage() {
  return null
}
