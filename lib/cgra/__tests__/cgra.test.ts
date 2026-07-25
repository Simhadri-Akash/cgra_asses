import { describe, expect, it } from 'vitest'
import { DOMAINS, TOTAL_DOMAIN_WEIGHT } from '../definition'
import { ALL_QUESTIONS } from '../sections'
import { SCORED_QUESTIONS } from '../questions'
import { calculateCompleteness } from '../completeness'
import { classifyRisk, computeScores } from '../scoring'
import { evaluateRedFlags } from '../red-flags'
import { generateRecommendations } from '../recommendations'
import { migratePrimitiveAnswers, migrateStoredDraft, parseStoredDraft } from '../migrations'
import { buildResultPayload } from '../results'
import {
  canDismissEmergency,
  createClinicalOverride,
  submissionGates,
  transitionWorkflow,
} from '../workflow'
import type {
  Answers,
  CgraAnswer,
  EmergencyCancellationRecord,
  EmergencyResponseRecord,
} from '../types'

const AT = '2026-07-26T10:30:00.000Z'

function choice(questionId: string, optionId: string, extra: Partial<CgraAnswer> = {}): CgraAnswer {
  return {
    questionId,
    status: 'answered',
    selectedOptionId: optionId,
    informationSource: 'Mixed sources',
    evidenceAttached: true,
    recordedAt: AT,
    ...extra,
  }
}

function completeLowRiskAnswers(): Answers {
  const answers: Answers = {}
  for (const question of ALL_QUESTIONS) {
    if (question.options?.length) {
      answers[question.id] = choice(question.id, question.options[0].id)
    } else {
      answers[question.id] = {
        questionId: question.id,
        status: 'answered',
        enteredValue: question.type === 'measurement' ? 100 : 'Recorded',
        informationSource: question.type === 'measurement' ? 'Measurement' : 'Mixed sources',
        unit: question.unit,
        evidenceAttached: true,
        recordedAt: AT,
      }
    }
  }
  return answers
}

describe('definition integrity', () => {
  it('uses the exact domain registry and weights totaling 100', () => {
    expect(DOMAINS.map(({ id, weight }) => [id, weight])).toEqual([
      ['A', 20], ['B', 8], ['C', 12], ['D', 15], ['E', 10], ['F', 10],
      ['G', 5], ['H', 5], ['I', 7], ['J', 3], ['K', 5],
    ])
    expect(TOTAL_DOMAIN_WEIGHT).toBe(100)
  })

  it('has unique approved stable question IDs', () => {
    const ids = SCORED_QUESTIONS.map((question) => question.id)
    expect(ids).toHaveLength(81)
    expect(new Set(ids).size).toBe(ids.length)
    expect(ids.every((id) => /^CGRA-[A-K]-\d{2}$/.test(id))).toBe(true)
  })

  it('assigns every scored question to a valid domain', () => {
    const domains = new Set(DOMAINS.map((domain) => domain.id))
    expect(SCORED_QUESTIONS.every((question) => question.domainId && domains.has(question.domainId))).toBe(true)
  })

  it('gives every scored option an explicit approved points value', () => {
    for (const question of SCORED_QUESTIONS) {
      expect(question.options?.map((option) => option.points)).toEqual([0, 1, 2, 3])
    }
  })
})

describe('deterministic scoring and missing data', () => {
  it('weights domains instead of equally averaging them', () => {
    const answers = completeLowRiskAnswers()
    for (const question of SCORED_QUESTIONS) {
      answers[question.id] = choice(
        question.id,
        question.options?.[question.domainId === 'A' ? 3 : 0].id ?? '',
      )
    }
    const result = computeScores(answers)
    expect(result.domains.find((domain) => domain.id === 'A')?.weighted).toBe(20)
    expect(result.totalWeighted).toBe(20)
  })

  it('removes approved Not Applicable items from the denominator', () => {
    const answers: Answers = {
      'CGRA-H-01': { questionId: 'CGRA-H-01', status: 'not_applicable', recordedAt: AT },
      'CGRA-H-02': choice('CGRA-H-02', 'CGRA-H-02.P3'),
    }
    const domain = computeScores(answers).domains.find((item) => item.id === 'H')
    expect(domain?.maxApplicable).toBe(3)
    expect(domain?.normalized).toBe(1)
    expect(domain?.weighted).toBe(5)
  })

  it.each(['unknown', 'declined'] as const)('does not score %s as zero risk', (status) => {
    const answers: Answers = {
      'CGRA-A-01': { questionId: 'CGRA-A-01', status, recordedAt: AT },
      'CGRA-A-03': choice('CGRA-A-03', 'CGRA-A-03.P3'),
    }
    const domain = computeScores(answers).domains.find((item) => item.id === 'A')
    expect(domain?.obtained).toBe(3)
    expect(domain?.maxApplicable).toBe(3)
    expect(domain?.normalized).toBe(1)
  })

  it('blocks a definitive score below minimum completeness', () => {
    const result = computeScores({ 'CGRA-A-01': choice('CGRA-A-01', 'CGRA-A-01.P0') })
    expect(result.authoritative).toBe(false)
    expect(result.total).toBeNull()
    expect(result.resultState).toBe('insufficient_information')
  })

  it('blocks finalization when a critical item is incomplete', () => {
    const answers = completeLowRiskAnswers()
    answers['CGRA-E-09'] = { questionId: 'CGRA-E-09', status: 'unknown', recordedAt: AT }
    const completeness = calculateCompleteness(answers)
    expect(completeness.criticalComplete).toBe(false)
    expect(computeScores(answers).authoritative).toBe(false)
  })

  it.each([
    [25, 'Low Risk'], [26, 'Moderate Risk'], [50, 'Moderate Risk'], [51, 'High Risk'],
    [75, 'High Risk'], [76, 'Critical Risk'],
  ] as const)('classifies boundary %s as %s', (score, expected) => {
    expect(classifyRisk(score)).toBe(expected)
  })
})

describe('red flags and emergency precedence', () => {
  it('triggers the two-or-more-falls red flag', () => {
    const flags = evaluateRedFlags({ 'CGRA-D-02': choice('CGRA-D-02', 'CGRA-D-02.P2') })
    expect(flags.some((flag) => flag.ruleId === 'RF.CGRA-D-02.MULTIPLE_FALLS')).toBe(true)
  })

  it('triggers low-SpO₂ below 92%', () => {
    const flags = evaluateRedFlags({
      'MEASURE-SPO2': {
        questionId: 'MEASURE-SPO2',
        status: 'answered',
        enteredValue: 91,
        unit: '%',
        informationSource: 'Measurement',
        recordedAt: AT,
      },
    })
    expect(flags[0]?.ruleId).toBe('RF.MEASURE.SPO2.LOW')
  })

  it('triggers self-harm emergency', () => {
    const flags = evaluateRedFlags({ 'CGRA-E-09': choice('CGRA-E-09', 'CGRA-E-09.P3') })
    expect(flags.some((flag) => flag.severity === 'emergency')).toBe(true)
  })

  it('routes safeguarding concerns to urgent or emergency flow', () => {
    const urgent = evaluateRedFlags({ 'SAFE-ABUSE': choice('SAFE-ABUSE', 'SAFE-ABUSE.SUSPECTED') })
    const emergency = evaluateRedFlags({ 'SAFE-ABUSE': choice('SAFE-ABUSE', 'SAFE-ABUSE.DANGER') })
    expect(urgent[0]?.severity).toBe('urgent')
    expect(emergency[0]?.severity).toBe('emergency')
  })

  it('preserves emergency precedence over a low total score', () => {
    const answers = completeLowRiskAnswers()
    answers['CGRA-E-09'] = choice('CGRA-E-09', 'CGRA-E-09.P3')
    expect(computeScores(answers).classification.label).toBe('Low Risk')
    expect(evaluateRedFlags(answers).some((flag) => flag.severity === 'emergency')).toBe(true)
  })
})

describe('submission, permissions and audit', () => {
  it('enforces submission gates', () => {
    const incomplete = submissionGates({})
    expect(incomplete.allowed).toBe(false)
    expect(incomplete.reasons.length).toBeGreaterThan(3)
    expect(submissionGates(completeLowRiskAnswers()).allowed).toBe(true)
  })

  it('requires reviewer authorization', () => {
    expect(() => transitionWorkflow({
      currentStatus: 'under-review',
      newStatus: 'approved',
      actorId: 'assessor-1',
      actorRole: 'assessor',
      assessorId: 'assessor-1',
    })).toThrow('Reviewer authorization')
  })

  it('prevents assessor self-approval', () => {
    expect(() => transitionWorkflow({
      currentStatus: 'under-review',
      newStatus: 'approved',
      actorId: 'same-person',
      actorRole: 'reviewer',
      assessorId: 'same-person',
    })).toThrow('cannot approve')
  })

  it('retains override audit metadata and original value', () => {
    const override = createClinicalOverride({
      originalValue: 'Moderate Risk',
      newValue: 'High-priority clinical review',
      reason: 'New verified discharge evidence',
      reviewerId: 'reviewer-1',
      reviewerRole: 'reviewer',
      at: AT,
    })
    expect(override.originalValue).toBe('Moderate Risk')
    expect(override.auditEventId).toContain('AUDIT-OVERRIDE')
  })

  it('prevents emergency dismissal without response or authorized cancellation', () => {
    expect(canDismissEmergency('flag-1', [], [])).toBe(false)
    const response = { flagId: 'flag-1' } as EmergencyResponseRecord
    const cancellation = { flagId: 'flag-2' } as EmergencyCancellationRecord
    expect(canDismissEmergency('flag-1', [response], [])).toBe(true)
    expect(canDismissEmergency('flag-2', [], [cancellation])).toBe(true)
  })
})

describe('recommendations, persistence and results', () => {
  it('maps specific findings to deterministic recommendations', () => {
    const recommendations = generateRecommendations({
      'CGRA-D-02': choice('CGRA-D-02', 'CGRA-D-02.P2'),
    }, new Date(AT))
    expect(recommendations.some((item) => item.questionIds.includes('CGRA-D-02'))).toBe(true)
    expect(recommendations.some((item) => item.professionalOrService.includes('closed-loop'))).toBe(true)
  })

  it('migrates primitive localStorage drafts explicitly and safely', () => {
    const migrated = migratePrimitiveAnswers({ oldText: 'value', oldNumber: 2, empty: '' }, AT)
    expect(migrated.oldText?.enteredValue).toBe('value')
    expect(migrated.oldNumber?.enteredValue).toBe(2)
    expect(migrated.empty?.status).toBe('not_assessed')
    expect(migrateStoredDraft({ answers: { oldText: 'value' }, lastSaved: 1 })?.schemaVersion).toBe(3)
    expect(parseStoredDraft('{broken')).toBeNull()
  })

  it('builds a complete result payload', () => {
    const result = buildResultPayload({
      assessmentId: 'CGRA-001',
      elderId: 'ELDER-001',
      answers: completeLowRiskAnswers(),
      assessmentDate: '2026-07-26',
      conductedBy: 'assessor-1',
      reviewedBy: 'reviewer-1',
      reviewStatus: 'finalized',
    })
    expect(result.assessmentDefinitionVersion).toBe('CGRA-2.0')
    expect(result.scoringRuleVersion).toBeTruthy()
    expect(result.score.domains).toHaveLength(11)
    expect(result.completion.scoredPercent).toBe(100)
    expect(result).toHaveProperty('activeRedFlags')
    expect(result).toHaveProperty('recommendations')
    expect(result).toHaveProperty('auditEvents')
  })
})
