import { ALL_QUESTIONS, QUESTION_SECTION } from './sections'
import type { ActiveRedFlag, Answers, RedFlagResolutionStatus } from './types'

export interface RedFlagState {
  acknowledgedBy?: string
  acknowledgedAt?: string
  resolutionStatus?: RedFlagResolutionStatus
}

export function evaluateRedFlags(
  answers: Answers,
  state: Record<string, RedFlagState> = {},
  now = new Date().toISOString(),
): ActiveRedFlag[] {
  const flags: ActiveRedFlag[] = []
  for (const question of ALL_QUESTIONS) {
    const answer = answers[question.id]
    if (!answer || answer.status !== 'answered') continue
    for (const rule of question.redFlags) {
      const optionTriggered =
        answer.selectedOptionId !== undefined && (rule.optionIds?.includes(answer.selectedOptionId) ?? false)
      const numericTriggered =
        typeof answer.enteredValue === 'number'
        && rule.numericBelow !== undefined
        && answer.enteredValue < rule.numericBelow
      if (!optionTriggered && !numericTriggered) continue
      const id = `${rule.id}:${question.id}`
      const stored = state[id]
      const triggeringResponse = answer.selectedOptionId
        ?? (answer.enteredValue === undefined ? 'Recorded response' : `${answer.enteredValue}${answer.unit ? ` ${answer.unit}` : ''}`)
      flags.push({
        id,
        ruleId: rule.id,
        sectionId: QUESTION_SECTION[question.id] ?? question.sectionId,
        questionId: question.id,
        triggeringResponse,
        severity: rule.severity,
        confirmationRequirement: rule.confirmationRequirement,
        immediateInstruction: rule.immediateInstruction,
        escalationOwner: rule.escalationOwner,
        notificationRecipients: rule.notificationRecipients,
        responseTarget: rule.responseTarget,
        taskToCreate: rule.taskToCreate,
        interruptsWorkflow: rule.interruptsWorkflow,
        overridePermission: rule.overridePermission,
        closureRequirement: rule.closureRequirement,
        acknowledged: stored?.acknowledgedAt !== undefined,
        acknowledgedBy: stored?.acknowledgedBy,
        acknowledgedAt: stored?.acknowledgedAt,
        resolutionStatus: stored?.resolutionStatus ?? 'active',
        createdAt: answer.recordedAt || now,
        sourceDocumentReference: rule.sourceDocumentReference,
        trigger: question.label,
      })
    }
  }
  const order = { emergency: 0, urgent: 1, priority: 2, routine: 3 }
  return flags.sort((a, b) => order[a.severity] - order[b.severity])
}
