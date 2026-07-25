import { DOMAINS } from './definition'
import { evaluateRedFlags } from './red-flags'
import { computeScores } from './scoring'
import type { Answers, DomainId, Recommendation } from './types'

const SERVICE: Record<DomainId, { service: string; role: string; frequency: string }> = {
  A: { service: 'Physician review', role: 'Clinician', frequency: 'According to condition-specific plan' },
  B: { service: 'Medication reconciliation and pharmacist/physician review', role: 'Pharmacist or clinician', frequency: 'At medication change and review date' },
  C: { service: 'Occupational therapy and ADL support review', role: 'Care Manager', frequency: 'At care-plan review' },
  D: { service: 'Physiotherapy and structured falls review', role: 'Physiotherapist', frequency: 'Prompt assessment and tracked follow-up' },
  E: { service: 'Cognitive or mental-wellness professional review', role: 'Clinician', frequency: 'According to safety and clinical plan' },
  F: { service: 'Nutrition and swallowing review', role: 'Dietitian or clinician', frequency: 'At nutrition review date' },
  G: { service: 'Vision, hearing and communication support review', role: 'Care Manager', frequency: 'At device and care-plan review' },
  H: { service: 'Bone-health and fracture-prevention review', role: 'Clinician', frequency: 'According to bone-health plan' },
  I: { service: 'Home-safety and accessibility assessment', role: 'Occupational therapist', frequency: 'Prompt visit and repair follow-up' },
  J: { service: 'Emergency-readiness dossier and contact plan', role: 'Care Manager', frequency: 'Review after every material change' },
  K: { service: 'Care coordination and overdue follow-up tracking', role: 'Care Manager', frequency: 'Until all gaps are closed' },
}

function dueDate(days: number, now: Date): string {
  const date = new Date(now)
  date.setDate(date.getDate() + days)
  return date.toISOString()
}

export function generateRecommendations(answers: Answers, now = new Date()): Recommendation[] {
  const scores = computeScores(answers)
  const flags = evaluateRedFlags(answers)
  const recommendations: Recommendation[] = []

  for (const domainScore of scores.domains.filter((domain) => (domain.normalized ?? 0) >= 0.5)) {
    const domain = DOMAINS.find((candidate) => candidate.id === domainScore.id)
    const mapping = SERVICE[domainScore.id]
    recommendations.push({
      id: `REC.DOMAIN.${domainScore.id}`,
      trigger: `${domainScore.label} normalized risk ${((domainScore.normalized ?? 0) * 100).toFixed(1)}%`,
      reason: domain?.actionGuidance ?? mapping.service,
      priority: (domainScore.normalized ?? 0) > 0.75 ? 'priority' : 'routine',
      professionalOrService: mapping.service,
      suggestedFrequency: mapping.frequency,
      responsibleRole: mapping.role,
      dueDate: dueDate((domainScore.normalized ?? 0) > 0.75 ? 1 : 7, now),
      approvalRequired: true,
      status: 'proposed',
      questionIds: [],
      domainId: domainScore.id,
      sourceDocumentReference: 'Care-plan Recommendation and Referral Matrix v1.0, section 8',
    })
  }

  for (const flag of flags) {
    recommendations.push({
      id: `REC.FLAG.${flag.ruleId}`,
      trigger: flag.trigger,
      reason: flag.immediateInstruction,
      priority: flag.severity,
      professionalOrService: flag.taskToCreate,
      suggestedFrequency: flag.responseTarget,
      responsibleRole: flag.escalationOwner,
      dueDate: dueDate(flag.severity === 'emergency' || flag.severity === 'urgent' ? 0 : 1, now),
      approvalRequired: flag.severity !== 'emergency',
      status: 'proposed',
      questionIds: [flag.questionId],
      sourceDocumentReference: flag.sourceDocumentReference,
    })
  }

  return [...new Map(recommendations.map((recommendation) => [recommendation.id, recommendation])).values()]
}
