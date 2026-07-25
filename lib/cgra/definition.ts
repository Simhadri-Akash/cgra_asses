import type { Domain, DomainId } from './types'

export const DOMAINS: readonly Domain[] = [
  { id: 'A', label: 'Medical complexity', shortLabel: 'Medical', weight: 20, maxRawPoints: 27, actionGuidance: 'Physician review, chronic-disease monitoring, diagnostics and discharge follow-up.' },
  { id: 'B', label: 'Medication safety', shortLabel: 'Medication', weight: 8, maxRawPoints: 18, actionGuidance: 'Medication reconciliation, pharmacist or physician review and administration support.' },
  { id: 'C', label: 'Functional dependency: ADL and IADL', shortLabel: 'Functional', weight: 12, maxRawPoints: 36, actionGuidance: 'Caregiver support, occupational therapy, adaptive equipment and ADL assistance.' },
  { id: 'D', label: 'Mobility and falls', shortLabel: 'Mobility', weight: 15, maxRawPoints: 27, actionGuidance: 'Physiotherapy, fall-prevention plan, walking-aid review and home modification.' },
  { id: 'E', label: 'Cognition and emotional health', shortLabel: 'Cognition', weight: 10, maxRawPoints: 27, actionGuidance: 'Cognitive review, mental-wellness referral, routine support and safety planning.' },
  { id: 'F', label: 'Nutrition and vitality', shortLabel: 'Nutrition', weight: 10, maxRawPoints: 24, actionGuidance: 'Nutrition review, meal support, swallowing assessment and hydration plan.' },
  { id: 'G', label: 'Vision, hearing and communication', shortLabel: 'Sensory', weight: 5, maxRawPoints: 12, actionGuidance: 'Eye or hearing review, device support and communication accommodations.' },
  { id: 'H', label: 'Bone health', shortLabel: 'Bone', weight: 5, maxRawPoints: 15, actionGuidance: 'Bone-health review, fracture prevention and rehabilitation follow-up.' },
  { id: 'I', label: 'Home safety', shortLabel: 'Home', weight: 7, maxRawPoints: 24, actionGuidance: 'Home-safety visit, repairs, grab bars, lighting and emergency alert access.' },
  { id: 'J', label: 'Emergency readiness', shortLabel: 'Emergency', weight: 3, maxRawPoints: 15, actionGuidance: 'Emergency dossier, contacts, ambulance plan and accessible records.' },
  { id: 'K', label: 'Healthcare utilization and coordination', shortLabel: 'Coordination', weight: 5, maxRawPoints: 18, actionGuidance: 'Care manager, appointment tracking, provider communication and overdue diagnostics.' },
] as const

export const DOMAIN_BY_ID = Object.fromEntries(DOMAINS.map((domain) => [domain.id, domain])) as Record<DomainId, Domain>

export const TOTAL_DOMAIN_WEIGHT = DOMAINS.reduce((sum, domain) => sum + domain.weight, 0)
