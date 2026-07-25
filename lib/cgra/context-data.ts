import type { DomainId } from './types'

export const ASSESSMENT_META = {
  name: 'CGRA Professional Baseline Assessment',
  shortName: 'CGRA Professional Baseline',
  version: 'BF-CGRA v2.0',
  estimatedDuration: '35–50 minutes',
  dueLabel: 'Due today',
}

export const CONDUCTED_BY = {
  name: 'Nurse Meera Krishnan',
  role: 'Senior Geriatric Assessor',
  professionalId: 'BF-NUR-018',
  mode: 'Home clinical visit',
}

export const ELDER = {
  name: 'Devendra Rao',
  age: 74,
  memberId: 'BF-ELD-1048',
  living: 'With spouse',
  language: 'Telugu',
  careManager: 'Priya Menon',
  allergies: 'Penicillin',
}

export const RESPONDENTS = {
  primary: 'Devendra Rao and Suresh Rao',
  detail: ['Devendra Rao (elder)', 'Suresh Rao (son)', 'Clinical observation', 'Medical records'],
  defaultSource: 'Mixed sources' as const,
}

export const REVIEWER = {
  name: 'Dr. Ananya Iyer',
  role: 'Consultant Physician and Clinical Reviewer',
}

export const SOURCE_LABELS = [
  'Elder interview',
  'Family interview',
  'Caregiver interview',
  'Clinical observation',
  'Medical records',
  'Measurement',
  'Mixed sources',
] as const

export const REVIEW_STATUS_OPTIONS = [
  { value: 'draft', label: 'Draft' },
  { value: 'submitted', label: 'Submitted' },
  { value: 'awaiting-review', label: 'Awaiting clinical review' },
  { value: 'under-review', label: 'Under review' },
  { value: 'clarification-requested', label: 'Clarification requested' },
  { value: 'approved', label: 'Approved' },
  { value: 'finalized', label: 'Finalized' },
  { value: 'rejected', label: 'Rejected with reason' },
] as const

export const CLINICAL_CONTEXT = {
  diagnoses: 4,
  dailyMedicines: 7,
  previousFalls: 2,
  hospitalizations: 1,
  activeRedFlags: 2,
  pendingMeasurements: 3,
  carePlan: 'Active',
  previousCgraDate: '12 Feb 2026',
  dueDate: '26 Jul 2026',
}

export const EXISTING_CONCERNS = [
  'Hypertension',
  'Diabetes',
  'Seven daily medications',
  'Two falls in the past year',
  'One recent hospitalization',
  'Needs bathing assistance',
  'Reduced appetite',
]

export const DOMAIN_META: { id: DomainId; label: string; short: string }[] = [
  { id: 'A', label: 'Medical complexity', short: 'Medical' },
  { id: 'B', label: 'Medication safety', short: 'Medication' },
  { id: 'C', label: 'Functional dependency: ADL and IADL', short: 'Functional' },
  { id: 'D', label: 'Mobility and falls', short: 'Mobility' },
  { id: 'E', label: 'Cognition and emotional health', short: 'Cognition' },
  { id: 'F', label: 'Nutrition and vitality', short: 'Nutrition' },
  { id: 'G', label: 'Vision, hearing and communication', short: 'Sensory' },
  { id: 'H', label: 'Bone health', short: 'Bone' },
  { id: 'I', label: 'Home safety', short: 'Home' },
  { id: 'J', label: 'Emergency readiness', short: 'Emergency' },
  { id: 'K', label: 'Healthcare utilization and coordination', short: 'Coordination' },
]

export const PROTOTYPE_NOTICE =
  'Prototype calculations only. Clinical validation and approval are required before production use.'
