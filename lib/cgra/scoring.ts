import { DOMAINS } from './definition'
import { SCORED_QUESTIONS } from './questions'
import { SECTIONS } from './sections'
import { calculateCompleteness, isAnswered, isApplicable } from './completeness'
import type { ActiveRedFlag, Answers, DomainScore, RiskClass, ScoreResult, SectionStatus } from './types'
import type { Question } from './types'

export { isAnswered }

export function visibleQuestions(questions: Question[], answers: Answers): Question[] {
  return questions.filter((question) => isApplicable(question, answers))
}

function halfUp(value: number): number {
  return Math.floor(value + 0.5)
}

export function classifyRisk(value: number): RiskClass {
  if (value <= 25) return 'Low Risk'
  if (value <= 50) return 'Moderate Risk'
  if (value <= 75) return 'High Risk'
  return 'Critical Risk'
}

function toneFor(classification: RiskClass): ScoreResult['classification']['tone'] {
  if (classification === 'Low Risk') return 'success'
  if (classification === 'Moderate Risk') return 'warning'
  if (classification === 'High Risk') return 'high-risk'
  if (classification === 'Critical Risk') return 'emergency'
  return 'neutral'
}

function domainSeverity(normalized: number | null): DomainScore['severity'] {
  if (normalized === null) return 'none'
  const percentage = normalized * 100
  if (percentage <= 25) return 'low'
  if (percentage <= 50) return 'moderate'
  if (percentage <= 75) return 'high'
  return 'critical'
}

export function computeScores(answers: Answers): ScoreResult {
  const completeness = calculateCompleteness(answers)
  const domains = DOMAINS.map((domain): DomainScore => {
    const questions = SCORED_QUESTIONS.filter(
      (question) => question.domainId === domain.id && isApplicable(question, answers),
    )
    let obtained = 0
    let maxApplicable = 0
    let answered = 0

    for (const question of questions) {
      const answer = answers[question.id]
      if (!isAnswered(answer)) continue
      const selected = question.options?.find((option) => option.id === answer?.selectedOptionId)
      if (!selected || selected.points === undefined) continue
      obtained += selected.points
      maxApplicable += Math.max(...(question.options ?? []).map((option) => option.points ?? 0))
      answered += 1
    }

    const normalized = maxApplicable > 0 ? obtained / maxApplicable : null
    const weighted = normalized === null ? 0 : Math.min(domain.weight, Math.max(0, normalized * domain.weight))
    return {
      id: domain.id,
      label: domain.label,
      shortLabel: domain.shortLabel,
      weight: domain.weight,
      obtained,
      maxApplicable,
      normalized,
      weighted,
      answered,
      applicable: questions.length,
      completionPercent: questions.length ? answered / questions.length * 100 : 100,
      severity: domainSeverity(normalized),
    }
  })

  const rawTotal = domains.reduce((sum, domain) => sum + domain.weighted, 0)
  const calculable = completeness.scoredPercent >= 75 && completeness.criticalComplete
  const totalWeighted = calculable ? Math.min(100, Math.max(0, rawTotal)) : null
  const total = totalWeighted === null ? null : halfUp(totalWeighted)
  const label = totalWeighted === null ? 'Not calculated' : classifyRisk(totalWeighted)

  return {
    domains,
    totalWeighted,
    total,
    classification: { label, tone: toneFor(label) },
    authoritative: completeness.resultState === 'final',
    resultState: completeness.resultState,
    topContributors: [...domains].sort((a, b) => b.weighted - a.weighted).slice(0, 3),
  }
}

export interface SectionProgress {
  status: SectionStatus
  answered: number
  total: number
  requiredMissing: number
  hasRedFlag: boolean
}

export function sectionProgress(sectionId: string, answers: Answers, redFlags: ActiveRedFlag[]): SectionProgress {
  const section = SECTIONS.find((candidate) => candidate.id === sectionId)
  if (!section) return { status: 'not-started', answered: 0, total: 0, requiredMissing: 0, hasRedFlag: false }
  const visible = section.questions.filter((question) => isApplicable(question, answers))
  const answered = visible.filter((question) => isAnswered(answers[question.id])).length
  const requiredMissing = visible.filter((question) => question.required && !isAnswered(answers[question.id])).length
  const hasRedFlag = redFlags.some((flag) => flag.sectionId === sectionId)
  let status: SectionStatus = 'not-started'
  if (answered === visible.length && requiredMissing === 0) status = 'completed'
  else if (requiredMissing > 0 && answered > 0) status = 'needs-attention'
  else if (answered > 0) status = 'in-progress'
  return { status, answered, total: visible.length, requiredMissing, hasRedFlag }
}

export function overallCompletion(answers: Answers) {
  const completeness = calculateCompleteness(answers)
  return {
    ...completeness,
    percent: halfUp(completeness.overallPercent),
  }
}
