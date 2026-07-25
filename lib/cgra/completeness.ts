import { ALL_QUESTIONS } from './sections'
import type { Answers, CompletenessResult, Question } from './types'

export function isApplicable(question: Question, answers: Answers): boolean {
  if (!question.applicability) return true
  const dependency = answers[question.applicability.questionId]
  return dependency?.status === 'answered'
    && dependency.selectedOptionId !== undefined
    && question.applicability.optionIds.includes(dependency.selectedOptionId)
}

export function isAnswered(answer: Answers[string]): boolean {
  if (!answer || answer.status !== 'answered') return false
  if (answer.selectedOptionId) return true
  if (answer.selectedOptionIds) return answer.selectedOptionIds.length > 0
  return answer.enteredValue !== undefined && answer.enteredValue !== ''
}

export function calculateCompleteness(answers: Answers): CompletenessResult {
  const applicable = ALL_QUESTIONS.filter((question) => isApplicable(question, answers))
  const required = applicable.filter((question) => question.required)
  const scored = applicable.filter((question) => question.scored)
  const critical = applicable.filter((question) => question.critical)
  const requiredMissing = required.filter((question) => !isAnswered(answers[question.id])).map((question) => question.id)
  const criticalMissing = critical.filter((question) => !isAnswered(answers[question.id])).map((question) => question.id)
  const requiredMeasurementsMissing = required
    .filter((question) => question.type === 'measurement' && !isAnswered(answers[question.id]))
    .map((question) => question.id)

  const answeredCount = applicable.filter((question) => isAnswered(answers[question.id])).length
  const scoredAnswered = scored.filter((question) => isAnswered(answers[question.id])).length
  const criticalAnswered = critical.length - criticalMissing.length
  const allAnswers = applicable.map((question) => answers[question.id]).filter((answer) => answer !== undefined)
  const evidenceQuestions = applicable.filter((question) => question.evidenceRequirement)
  const evidenceAttached = evidenceQuestions.filter((question) => answers[question.id]?.evidenceAttached).length
  const overallPercent = required.length ? (required.length - requiredMissing.length) / required.length * 100 : 100
  const scoredPercent = scored.length ? scoredAnswered / scored.length * 100 : 100
  const criticalPercent = critical.length ? criticalAnswered / critical.length * 100 : 100

  let resultState: CompletenessResult['resultState']
  if (criticalMissing.length > 0 || scoredPercent < 75) resultState = 'insufficient_information'
  else if (scoredPercent < 90) resultState = 'provisional'
  else resultState = 'final'

  const confidence: CompletenessResult['confidence'] =
    scoredPercent >= 90 && criticalMissing.length === 0
      ? 'High'
      : scoredPercent >= 75 && criticalMissing.length === 0
        ? 'Medium'
        : 'Low'

  return {
    overallPercent,
    scoredPercent,
    criticalPercent,
    criticalComplete: criticalMissing.length === 0,
    requiredMissing,
    criticalMissing,
    requiredMeasurementsMissing,
    unknownCount: allAnswers.filter((answer) => answer?.status === 'unknown').length,
    declinedCount: allAnswers.filter((answer) => answer?.status === 'declined').length,
    notAssessedCount: allAnswers.filter((answer) => answer?.status === 'not_assessed').length,
    unableToAssessCount: allAnswers.filter((answer) => answer?.status === 'unable_to_assess').length,
    notApplicableCount: allAnswers.filter((answer) => answer?.status === 'not_applicable').length,
    proxyCount: allAnswers.filter((answer) =>
      answer?.informationSource === 'Family interview' || answer?.informationSource === 'Caregiver interview',
    ).length,
    evidenceExpected: evidenceQuestions.length,
    evidenceAttached,
    evidencePercent: evidenceQuestions.length ? evidenceAttached / evidenceQuestions.length * 100 : 100,
    confidence,
    resultState,
    answered: answeredCount,
    total: applicable.length,
  }
}
