export const ASSESSMENT_DEFINITION_VERSION = 'CGRA-2.0'
export const SCORING_RULE_VERSION = 'CGRA-SCORE-1.0'
export const DRAFT_SCHEMA_VERSION = 3

export type DomainId = 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'G' | 'H' | 'I' | 'J' | 'K'

export type AnswerStatus =
  | 'answered'
  | 'unknown'
  | 'declined'
  | 'not_assessed'
  | 'unable_to_assess'
  | 'not_applicable'

export type InformationSource =
  | 'Elder interview'
  | 'Family interview'
  | 'Caregiver interview'
  | 'Clinical observation'
  | 'Medical records'
  | 'Measurement'
  | 'Mixed sources'

export interface CgraAnswer {
  questionId: string
  status: AnswerStatus
  selectedOptionId?: string
  selectedOptionIds?: string[]
  enteredValue?: string | number | boolean
  unit?: string
  notes?: string
  informationSource?: InformationSource
  respondentId?: string
  observedBy?: string
  evidenceAttached?: boolean
  evidenceIds?: string[]
  measurementMethod?: string
  device?: string
  confirmed?: boolean
  recordedAt: string
}

export type Answers = Record<string, CgraAnswer | undefined>

export type ControlType =
  | 'scored-choice'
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

export type FlagSeverity = 'emergency' | 'urgent' | 'priority' | 'routine'

export interface QuestionOption {
  id: string
  value: string
  label: string
  points?: number
  description?: string
}

export interface ApplicabilityRule {
  questionId: string
  optionIds: string[]
}

export interface RedFlagRule {
  id: string
  questionId: string
  optionIds?: string[]
  numericBelow?: number
  severity: FlagSeverity
  confirmationRequirement: string
  immediateInstruction: string
  escalationOwner: string
  notificationRecipients: string[]
  responseTarget: string
  taskToCreate: string
  interruptsWorkflow: boolean
  overridePermission: string
  closureRequirement: string
  sourceDocumentReference: string
}

export interface Question {
  id: string
  code: string
  assessmentVersion: string
  sectionId: string
  domainId?: DomainId
  label: string
  helper?: string
  type: ControlType
  required: boolean
  critical: boolean
  scored: boolean
  options?: QuestionOption[]
  unit?: string
  placeholder?: string
  min?: number
  max?: number
  step?: number
  applicability?: ApplicabilityRule
  redFlags: RedFlagRule[]
  allowedStatuses: AnswerStatus[]
  informationSources: InformationSource[]
  evidenceRequirement?: string
  sourceDocumentReference: string
  normalRange?: { low?: number; high?: number; label: string }
}

export interface Domain {
  id: DomainId
  label: string
  shortLabel: string
  weight: number
  maxRawPoints: number
  actionGuidance: string
}

export type SectionStatus =
  | 'not-started'
  | 'in-progress'
  | 'completed'
  | 'needs-attention'
  | 'clarification'

export interface Section {
  id: string
  number: number
  title: string
  shortTitle: string
  domain?: DomainId
  intro?: string
  note?: string
  scored: boolean
  questions: Question[]
}

export type RedFlagResolutionStatus = 'active' | 'acknowledged' | 'action_in_progress' | 'resolved' | 'closed'

export interface ActiveRedFlag {
  id: string
  ruleId: string
  sectionId: string
  questionId: string
  triggeringResponse: string
  severity: FlagSeverity
  confirmationRequirement: string
  immediateInstruction: string
  escalationOwner: string
  notificationRecipients: string[]
  responseTarget: string
  taskToCreate: string
  interruptsWorkflow: boolean
  overridePermission: string
  closureRequirement: string
  acknowledged: boolean
  acknowledgedBy?: string
  acknowledgedAt?: string
  resolutionStatus: RedFlagResolutionStatus
  createdAt: string
  sourceDocumentReference: string
  trigger: string
}

export interface DomainScore {
  id: DomainId
  label: string
  shortLabel: string
  weight: number
  obtained: number
  maxApplicable: number
  normalized: number | null
  weighted: number
  answered: number
  applicable: number
  completionPercent: number
  severity: 'none' | 'low' | 'moderate' | 'high' | 'critical'
}

export type RiskClass = 'Low Risk' | 'Moderate Risk' | 'High Risk' | 'Critical Risk' | 'Not calculated'
export type ResultState =
  | 'final'
  | 'provisional'
  | 'insufficient_information'
  | 'awaiting_clarification'
  | 'unable_to_calculate'

export interface CompletenessResult {
  overallPercent: number
  scoredPercent: number
  criticalPercent: number
  criticalComplete: boolean
  requiredMissing: string[]
  criticalMissing: string[]
  requiredMeasurementsMissing: string[]
  unknownCount: number
  declinedCount: number
  notAssessedCount: number
  unableToAssessCount: number
  notApplicableCount: number
  proxyCount: number
  evidenceExpected: number
  evidenceAttached: number
  evidencePercent: number
  confidence: 'High' | 'Medium' | 'Low'
  resultState: ResultState
  answered: number
  total: number
}

export interface ScoreResult {
  domains: DomainScore[]
  totalWeighted: number | null
  total: number | null
  classification: {
    label: RiskClass
    tone: 'success' | 'warning' | 'high-risk' | 'emergency' | 'neutral'
  }
  authoritative: boolean
  resultState: ResultState
  topContributors: DomainScore[]
}

export interface Recommendation {
  id: string
  trigger: string
  reason: string
  priority: FlagSeverity
  professionalOrService: string
  suggestedFrequency: string
  responsibleRole: string
  dueDate: string
  approvalRequired: boolean
  status: 'proposed' | 'approved' | 'modified' | 'declined' | 'completed'
  questionIds: string[]
  domainId?: DomainId
  sourceDocumentReference: string
}

export type ActorRole = 'assessor' | 'reviewer' | 'medical_director' | 'safeguarding_lead' | 'care_manager'
export type ReviewStatus =
  | 'draft'
  | 'submitted'
  | 'awaiting-review'
  | 'under-review'
  | 'clarification-requested'
  | 'approved'
  | 'finalized'
  | 'rejected'

export interface WorkflowEvent {
  id: string
  previousStatus: ReviewStatus
  newStatus: ReviewStatus
  actorId: string
  actorRole: ActorRole
  reason?: string
  at: string
}

export interface ClinicalOverride {
  id: string
  originalValue: string
  newValue: string
  reason: string
  reviewerId: string
  reviewerRole: 'reviewer' | 'medical_director'
  at: string
  auditEventId: string
}

export interface EmergencyResponseRecord {
  flagId: string
  emergencyServiceContacted: boolean
  contactedNumber: string
  contactTime: string
  personWhoContacted: string
  currentLocation: string
  elderStatus: string
  familyNotified: boolean
  careManagerNotified: boolean
  clinicianNotified: boolean
  responderDetails: string
  immediateAction: string
  followUpTask: string
  recordedBy: string
  recordedAt: string
}

export interface EmergencyCancellationRecord {
  flagId: string
  cancellationReason: string
  authorizedRole: 'reviewer' | 'medical_director'
  authorizedUser: string
  supportingNote: string
  at: string
  auditEventId: string
}

export interface SubmissionGateResult {
  allowed: boolean
  reasons: string[]
}

export interface AssessmentResultPayload {
  assessmentId: string
  elderId: string
  assessmentDefinitionVersion: string
  scoringRuleVersion: string
  assessmentDate: string
  conductedBy: string
  informationSources: InformationSource[]
  reviewedBy?: string
  reviewStatus: ReviewStatus
  completion: CompletenessResult
  score: ScoreResult
  activeRedFlags: ActiveRedFlag[]
  acknowledgedRedFlags: ActiveRedFlag[]
  resolvedRedFlags: ActiveRedFlag[]
  missingRequiredInformation: string[]
  abnormalMeasurements: string[]
  recommendations: Recommendation[]
  monitoringFrequency: string
  clinicalReviewRequired: boolean
  signOffStatus: ReviewStatus
  nextAssessmentDate?: string
  auditEvents: WorkflowEvent[]
}

export type AppView = 'dashboard' | 'form' | 'review' | 'result' | 'signoff'
