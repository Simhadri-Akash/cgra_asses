// BeFine CGRA v2.0 — Type definitions
// Source of truth (in conflict-resolution priority order):
//   1. BeFine Master Assessment Technical Implementation Specification v1.0
//   2. BeFine CGRA Professional Baseline Assessment Form and Question Dictionary v2.0
//   3. BeFine Unified Assessment Scoring, Red-Flag and Outcome Comparison Specification v1.0
//   4. BeFine Assessor SOP, Consent and Escalation Manual v1.0
//   5. BeFine Care-Plan Recommendation and Referral Matrix v1.0
// All clinical rules are extracted from those documents. See CGRA_RULE_TRACEABILITY.md.

export const ASSESSMENT_DEFINITION_VERSION = 'CGRA-DEF-2.0'
export const SCORING_RULE_VERSION = 'CGRA-SCORE-1.0'

/** 11 scored clinical domains (Question Dictionary section 9, domains A–K). */
export type DomainId =
  | 'A' // Medical complexity
  | 'B' // Medication safety
  | 'C' // Functional dependency (ADL/IADL)
  | 'D' // Mobility and falls
  | 'E' // Cognition and emotional health
  | 'F' // Nutrition and vitality
  | 'G' // Vision, hearing and communication
  | 'H' // Bone health
  | 'I' // Home safety
  | 'J' // Emergency readiness
  | 'K' // Healthcare utilization and coordination

export type ControlType =
  | 'scored-choice' // single-select scored option (0–3 raw points)
  | 'radio'
  | 'segmented'
  | 'yesno'
  | 'number'
  | 'measurement'
  | 'textarea'
  | 'text'
  | 'select'
  | 'multiselect'
  | 'date'
  | 'time'

/** Red-flag severity ladder (Unified spec 11.1). */
export type FlagSeverity = 'emergency' | 'urgent' | 'priority' | 'monitor' | 'information'

/** Information source for a recorded answer (Question Dictionary 12.1). */
export type SourceLabel =
  | 'elder'
  | 'family'
  | 'caregiver'
  | 'observation'
  | 'records'
  | 'measurement'
  | 'mixed'

/** Response states (Question Dictionary section 12, Unified spec 5.1). */
export type AnswerStatus =
  | 'answered'
  | 'not-applicable'
  | 'unknown'
  | 'declined'
  | 'unable-to-assess'
  | 'not-yet-due'

export type SectionStatus =
  | 'not-started'
  | 'in-progress'
  | 'completed'
  | 'needs-attention'
  | 'clarification'

export interface QuestionOption {
  value: string
  label: string
  /** Raw clinical-risk points for the option (0–3), per the Question Dictionary. */
  points?: number
}

/** Red-flag rule (Unified spec 11.2 minimum fields). */
export interface RedFlagRule {
  id: string
  /** Option values (choice/select/yesno/multiselect) that trigger the flag. */
  when?: string[]
  /** For measurements: 'low' | 'high' relative to the reference range. */
  whenMeasure?: 'low' | 'high'
  severity: FlagSeverity
  trigger: string
  context: string
  immediateAction: string
  escalationOwner: string
  recipients: string
  responseTarget: string
  taskToCreate: string
  interruptsForm?: boolean
  confirmationRequirement: string
  overridePermission: string
  closureRequirement: string
  source: string
}

export interface Question {
  id: string
  /** Stable code (identical to id for CGRA dictionary items). */
  code: string
  label: string
  helper?: string
  required?: boolean
  /** True when the item must be complete before a final score can be issued. */
  critical?: boolean
  type: ControlType
  /** True when the question contributes raw points to a domain. */
  scored?: boolean
  options?: QuestionOption[]
  unit?: string
  placeholder?: string
  min?: number
  max?: number
  step?: number
  domain?: DomainId
  showWhen?: { qid: string; equals: string[] }
  redFlags?: RedFlagRule[]
  /** Reference range for measurements (prototype only, not clinically validated). */
  normalRange?: { low?: number; high?: number; label: string }
  /** Which response states are permitted for this item. */
  allowUnknown?: boolean
  allowDeclined?: boolean
  allowNotApplicable?: boolean
  allowUnableToAssess?: boolean
  evidenceRequirement?: string
  respondentSources?: SourceLabel[]
  sourceDocument: string
  sourceSection: string
}

export interface Domain {
  id: DomainId
  label: string
  shortLabel: string
  /** Configured domain weight out of 100 (Question Dictionary section 9). */
  weight: number
  /** Sum of maximum applicable raw points across scored items (dictionary stated). */
  maxRawPoints: number
  actionGuidance: string
}

export interface Section {
  id: string
  number: number
  title: string
  shortTitle: string
  domain?: DomainId
  intro?: string
  note?: string
  /** Section carries clinical scoring vs. supporting/non-scored context. */
  scored: boolean
  questions: Question[]
}

/** Rich answer value object (Question Dictionary "Input value handling"). */
export interface AnswerValue {
  status: AnswerStatus
  /** Selected option value for choice-type questions. */
  optionValue?: string
  /** Selected option values for multiselect questions. */
  optionValues?: string[]
  /** Free/entered/measured value for text/number/measurement/date questions. */
  enteredValue?: string | number
  unit?: string
  notes?: string
  informationSource?: SourceLabel
  evidenceAttached?: boolean
  recordedAt?: number
}

export interface Answers {
  [questionId: string]: AnswerValue | undefined
}

export interface ActiveRedFlag extends RedFlagRule {
  key: string
  sectionId: string
  questionId: string
  triggeringResponse: string
  acknowledged: boolean
}

export interface DomainScore {
  id: DomainId
  label: string
  shortLabel: string
  weight: number
  /** Sum of obtained raw points for answered scored items. */
  obtained: number
  /** Sum of maximum applicable raw points for answered scored items. */
  maxApplicable: number
  /** obtained / maxApplicable (0–1), or null when nothing scorable answered. */
  normalized: number | null
  /** normalized * weight (0..weight). */
  weighted: number
  /** How many scored items answered vs applicable. */
  answered: number
  applicable: number
  severity: 'none' | 'low' | 'moderate' | 'high'
}

export type RiskClass = 'Low' | 'Moderate' | 'High' | 'Critical' | 'Not calculated'

export type CompletenessStatus = 'complete' | 'provisional' | 'incomplete'

export interface CompletenessResult {
  overallPercent: number
  scoredPercent: number
  criticalComplete: boolean
  requiredMissing: string[]
  criticalMissing: string[]
  requiredMeasurementsMissing: string[]
  unknownCount: number
  declinedCount: number
  notAssessedCount: number
  notApplicableCount: number
  proxyCount: number
  evidenceExpected: number
  evidenceAttached: number
  status: CompletenessStatus
  confidence: 'high' | 'moderate' | 'low'
}

export interface ScoreResult {
  domains: DomainScore[]
  totalWeighted: number
  total: number
  classification: RiskClass
  /** True when completeness gate allows an authoritative (non-provisional) total. */
  authoritative: boolean
  topContributors: DomainScore[]
}

export interface Referral {
  id: string
  trigger: string
  reason: string
  priority: FlagSeverity
  service: string
  responsibleRole: string
  suggestedFrequency: string
  dueLabel: string
  approvalRequired: boolean
  domain?: DomainId
  source: string
}

/** Clinical review workflow (Question Dictionary section 5, prompt spec). */
export type ReviewStatus =
  | 'draft'
  | 'submitted'
  | 'awaiting-review'
  | 'under-review'
  | 'clarification-requested'
  | 'approved'
  | 'finalized'
  | 'rejected'

export interface OverrideRecord {
  questionId: string
  originalValue: string
  newValue: string
  reason: string
  reviewer: string
  at: number
}

export type AppView = 'dashboard' | 'form' | 'review' | 'result' | 'signoff'
