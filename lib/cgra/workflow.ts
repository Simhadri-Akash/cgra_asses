import { canFinalize, canReview, canSelfApprove } from './permissions'
import type {
  ActorRole,
  ActiveRedFlag,
  Answers,
  ClinicalOverride,
  EmergencyCancellationRecord,
  EmergencyResponseRecord,
  ReviewStatus,
  SubmissionGateResult,
  WorkflowEvent,
} from './types'
import { calculateCompleteness } from './completeness'
import { evaluateRedFlags } from './red-flags'

const TRANSITIONS: Record<ReviewStatus, ReviewStatus[]> = {
  draft: ['submitted'],
  submitted: ['awaiting-review'],
  'awaiting-review': ['under-review'],
  'under-review': ['clarification-requested', 'approved', 'rejected'],
  'clarification-requested': ['submitted'],
  approved: ['finalized'],
  finalized: [],
  rejected: [],
}

export function submissionGates(
  answers: Answers,
  assessorDeclaration = false,
  evaluatedFlags?: ActiveRedFlag[],
): SubmissionGateResult {
  const completeness = calculateCompleteness(answers)
  const flags = evaluatedFlags ?? evaluateRedFlags(answers)
  const reasons: string[] = []
  if (completeness.requiredMissing.length) reasons.push(`${completeness.requiredMissing.length} required responses are missing.`)
  if (completeness.requiredMeasurementsMissing.length) reasons.push(`${completeness.requiredMeasurementsMissing.length} required measurements are missing.`)
  if (completeness.scoredPercent < 75) reasons.push('Scored-item completeness is below 75%.')
  if (!completeness.criticalComplete) reasons.push('Critical-item completeness must be 100%.')
  if (answers.consent?.selectedOptionId !== 'consent.YES') reasons.push('Consent has not been confirmed.')
  if (!assessorDeclaration && answers.assessorDeclaration?.selectedOptionId !== 'assessorDeclaration.YES') {
    reasons.push('Assessor declaration has not been confirmed.')
  }
  if (!answers.respondentName || !answers.respondentRelationship) reasons.push('Required respondent metadata is missing.')
  if (completeness.evidenceAttached < completeness.evidenceExpected) reasons.push('Required response evidence is incomplete.')
  if (flags.some((flag) => flag.severity === 'emergency' && !flag.acknowledged)) reasons.push('An emergency red flag remains unacknowledged.')
  if (flags.some((flag) => flag.severity === 'urgent' && !flag.acknowledged)) reasons.push('An urgent red flag remains unacknowledged.')
  return { allowed: reasons.length === 0, reasons }
}

export function createClinicalOverride(input: Omit<ClinicalOverride, 'id' | 'auditEventId'>): ClinicalOverride {
  if (!input.reason.trim()) throw new Error('An override reason is required.')
  const suffix = `${input.reviewerId}-${input.at}`
  return {
    ...input,
    id: `OVERRIDE-${suffix}`,
    auditEventId: `AUDIT-OVERRIDE-${suffix}`,
  }
}

export function canDismissEmergency(
  flagId: string,
  responses: EmergencyResponseRecord[],
  cancellations: EmergencyCancellationRecord[],
): boolean {
  return responses.some((record) => record.flagId === flagId)
    || cancellations.some((record) => record.flagId === flagId)
}

export function transitionWorkflow(input: {
  currentStatus: ReviewStatus
  newStatus: ReviewStatus
  actorId: string
  actorRole: ActorRole
  assessorId: string
  reason?: string
  gates?: SubmissionGateResult
  at?: string
}): WorkflowEvent {
  if (!TRANSITIONS[input.currentStatus].includes(input.newStatus)) {
    throw new Error(`Transition ${input.currentStatus} → ${input.newStatus} is not allowed.`)
  }
  if (['under-review', 'clarification-requested', 'approved', 'rejected'].includes(input.newStatus) && !canReview(input.actorRole)) {
    throw new Error('Reviewer authorization is required.')
  }
  if (input.newStatus === 'approved' && !canSelfApprove(input.actorId, input.assessorId)) {
    throw new Error('An assessor cannot approve their own submission.')
  }
  if (input.newStatus === 'finalized' && !canFinalize(input.actorRole)) {
    throw new Error('Reviewer authorization is required to finalize.')
  }
  if (['clarification-requested', 'rejected'].includes(input.newStatus) && !input.reason?.trim()) {
    throw new Error('A reason is required for this transition.')
  }
  if (['submitted', 'finalized'].includes(input.newStatus) && input.gates && !input.gates.allowed) {
    throw new Error(input.gates.reasons.join(' '))
  }
  return {
    id: `WF-${input.currentStatus}-${input.newStatus}-${input.at ?? Date.now()}`,
    previousStatus: input.currentStatus,
    newStatus: input.newStatus,
    actorId: input.actorId,
    actorRole: input.actorRole,
    reason: input.reason,
    at: input.at ?? new Date().toISOString(),
  }
}
