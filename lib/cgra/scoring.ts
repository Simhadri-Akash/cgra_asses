import { SECTIONS } from './sections'
import { DOMAIN_META } from './context-data'
import type { ActiveRedFlag, Answers, DomainId, DomainScore, Question, SectionStatus } from './types'

export function isAnswered(v: Answers[string]): boolean {
  if (v === undefined || v === null) return false
  if (typeof v === 'string') return v.trim() !== ''
  if (Array.isArray(v)) return v.length > 0
  if (typeof v === 'number') return !Number.isNaN(v)
  return true
}

/** Questions currently visible given conditional rules. */
export function visibleQuestions(questions: Question[], answers: Answers): Question[] {
  return questions.filter((q) => {
    if (!q.showWhen) return true
    const dep = answers[q.showWhen.qid]
    if (typeof dep !== 'string') return false
    return q.showWhen.equals.includes(dep)
  })
}

function optionRisk(q: Question, value: string): number {
  const opt = q.options?.find((o) => o.value === value)
  return opt?.risk ?? 0
}

function measurementOutOfRange(q: Question, value: number): 'low' | 'high' | null {
  if (!q.normalRange) return null
  if (q.normalRange.low !== undefined && value < q.normalRange.low) return 'low'
  if (q.normalRange.high !== undefined && value > q.normalRange.high) return 'high'
  return null
}

export interface ScoreResult {
  total: number
  classification: { label: string; tone: 'success' | 'warning' | 'high-risk' | 'emergency' }
  domains: DomainScore[]
}

export function classify(total: number): ScoreResult['classification'] {
  if (total <= 25) return { label: 'Low Risk', tone: 'success' }
  if (total <= 50) return { label: 'Moderate Risk', tone: 'warning' }
  if (total <= 75) return { label: 'High Risk', tone: 'high-risk' }
  return { label: 'Critical Risk', tone: 'emergency' }
}

export function computeScores(answers: Answers): ScoreResult {
  const domainRaw: Record<string, number> = {}
  const domainMax: Record<string, number> = {}

  for (const section of SECTIONS) {
    for (const q of section.questions) {
      if (!q.domain) continue
      const d = q.domain
      domainMax[d] = domainMax[d] ?? 0
      domainRaw[d] = domainRaw[d] ?? 0

      if (q.type === 'multiselect') {
        const maxSum = (q.options ?? []).reduce((a, o) => a + (o.risk ?? 0), 0)
        domainMax[d] += Math.min(maxSum, 4)
        const val = answers[q.id]
        if (Array.isArray(val)) {
          const sum = val.reduce((a, v) => a + optionRisk(q, v), 0)
          domainRaw[d] += Math.min(sum, 4)
        }
      } else if (q.type === 'measurement') {
        domainMax[d] += 3
        const val = answers[q.id]
        if (typeof val === 'number' && measurementOutOfRange(q, val)) {
          domainRaw[d] += 3
        }
      } else if (q.options) {
        const maxOpt = Math.max(0, ...q.options.map((o) => o.risk ?? 0))
        domainMax[d] += maxOpt
        const val = answers[q.id]
        if (typeof val === 'string') domainRaw[d] += optionRisk(q, val)
      }
    }
  }

  const domains: DomainScore[] = DOMAIN_META.map((m) => {
    const max = domainMax[m.id] || 1
    const raw = domainRaw[m.id] || 0
    const percent = Math.round((raw / max) * 100)
    return { id: m.id as DomainId, label: m.label, score: raw, max, percent }
  })

  const active = domains.filter((d) => d.max > 1)
  const total = active.length
    ? Math.round(active.reduce((a, d) => a + d.percent, 0) / active.length)
    : 0

  return { total, classification: classify(total), domains }
}

export function computeRedFlags(answers: Answers): ActiveRedFlag[] {
  const flags: ActiveRedFlag[] = []
  for (const section of SECTIONS) {
    for (const q of section.questions) {
      if (!q.redFlag) continue
      const val = answers[q.id]
      let triggered = false
      if (q.type === 'multiselect' && Array.isArray(val)) {
        triggered = q.redFlag.when.some((w) => val.includes(w))
      } else if (q.type === 'measurement' && typeof val === 'number') {
        const oor = measurementOutOfRange(q, val)
        triggered = oor !== null && q.redFlag.when.includes(oor)
      } else if (typeof val === 'string') {
        triggered = q.redFlag.when.includes(val)
      }
      if (triggered) {
        flags.push({
          id: `${section.id}-${q.id}`,
          sectionId: section.id,
          questionId: q.id,
          severity: q.redFlag.severity,
          trigger: q.redFlag.trigger,
          context: q.redFlag.context,
          action: q.redFlag.action,
          owner: q.redFlag.owner,
          recipients: q.redFlag.recipients,
          responseTarget: q.redFlag.responseTarget,
          acknowledged: false,
        })
      }
    }
  }
  const order = { emergency: 0, urgent: 1, priority: 2, routine: 3 }
  return flags.sort((a, b) => order[a.severity] - order[b.severity])
}

export interface SectionProgress {
  status: SectionStatus
  answered: number
  total: number
  requiredMissing: number
  hasRedFlag: boolean
}

export function sectionProgress(sectionId: string, answers: Answers, redFlags: ActiveRedFlag[]): SectionProgress {
  const section = SECTIONS.find((s) => s.id === sectionId)!
  const visible = visibleQuestions(section.questions, answers)
  const answered = visible.filter((q) => isAnswered(answers[q.id])).length
  const required = visible.filter((q) => q.required)
  const requiredMissing = required.filter((q) => !isAnswered(answers[q.id])).length
  const hasRedFlag = redFlags.some((f) => f.sectionId === sectionId)

  let status: SectionStatus
  if (answered === 0) status = 'not-started'
  else if (answered === visible.length && requiredMissing === 0) status = 'completed'
  else if (requiredMissing > 0) status = 'needs-attention'
  else status = 'in-progress'

  return { status, answered, total: visible.length, requiredMissing, hasRedFlag }
}

export function overallCompletion(answers: Answers): { percent: number; answered: number; total: number } {
  let answered = 0
  let total = 0
  for (const section of SECTIONS) {
    const visible = visibleQuestions(section.questions, answers)
    total += visible.length
    answered += visible.filter((q) => isAnswered(answers[q.id])).length
  }
  return { percent: total ? Math.round((answered / total) * 100) : 0, answered, total }
}
