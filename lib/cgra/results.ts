import { calculateCompleteness } from './completeness'
import { generateRecommendations } from './recommendations'
import { computeScores } from './scoring'
import { evaluateRedFlags } from './red-flags'
import { ASSESSMENT_DEFINITION_VERSION, SCORING_RULE_VERSION } from './types'
import type { Answers, AssessmentResultPayload, InformationSource, ReviewStatus, WorkflowEvent } from './types'

export function buildResultPayload(input: {
  assessmentId: string
  elderId: string
  answers: Answers
  assessmentDate: string
  conductedBy: string
  reviewedBy?: string
  reviewStatus: ReviewStatus
  auditEvents?: WorkflowEvent[]
}): AssessmentResultPayload {
  const redFlags = evaluateRedFlags(input.answers)
  const completion = calculateCompleteness(input.answers)
  const score = computeScores(input.answers)
  const sources = new Set<InformationSource>()
  for (const answer of Object.values(input.answers)) {
    if (answer?.informationSource) sources.add(answer.informationSource)
  }
  const abnormalMeasurements = redFlags
    .filter((flag) => flag.questionId.startsWith('MEASURE-'))
    .map((flag) => `${flag.questionId}: ${flag.triggeringResponse}`)
  const monitoringFrequency =
    score.classification.label === 'Critical Risk' ? 'High-frequency monitoring'
      : score.classification.label === 'High Risk' ? 'Monthly monitoring'
        : score.classification.label === 'Moderate Risk' ? 'Quarterly monitoring'
          : score.classification.label === 'Low Risk' ? 'Routine follow-up'
            : 'Follow-up required before monitoring cadence is finalized'
  return {
    assessmentId: input.assessmentId,
    elderId: input.elderId,
    assessmentDefinitionVersion: ASSESSMENT_DEFINITION_VERSION,
    scoringRuleVersion: SCORING_RULE_VERSION,
    assessmentDate: input.assessmentDate,
    conductedBy: input.conductedBy,
    informationSources: [...sources],
    reviewedBy: input.reviewedBy,
    reviewStatus: input.reviewStatus,
    completion,
    score,
    activeRedFlags: redFlags.filter((flag) => flag.resolutionStatus === 'active'),
    acknowledgedRedFlags: redFlags.filter((flag) => flag.acknowledged),
    resolvedRedFlags: redFlags.filter((flag) => ['resolved', 'closed'].includes(flag.resolutionStatus)),
    missingRequiredInformation: completion.requiredMissing,
    abnormalMeasurements,
    recommendations: generateRecommendations(input.answers),
    monitoringFrequency,
    clinicalReviewRequired: redFlags.length > 0 || !score.authoritative,
    signOffStatus: input.reviewStatus,
    auditEvents: input.auditEvents ?? [],
  }
}
