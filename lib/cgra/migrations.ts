import { DRAFT_SCHEMA_VERSION } from './types'
import type {
  Answers,
  CgraAnswer,
  EmergencyCancellationRecord,
  EmergencyResponseRecord,
  ReviewStatus,
  WorkflowEvent,
} from './types'

export const STORAGE_KEY = 'befine-cgra-draft-v3'
export const LEGACY_STORAGE_KEYS = ['befine-cgra-draft-v2', 'befine-cgra-draft-v1']

export interface StoredDraft {
  schemaVersion: number
  answers: Answers
  lastSavedAt: string
  reviewStatus: ReviewStatus
  acknowledgedFlags: string[]
  locked: boolean
  emergencyResponses: EmergencyResponseRecord[]
  emergencyCancellations: EmergencyCancellationRecord[]
  workflowEvents: WorkflowEvent[]
}

const STATUSES = new Set(['answered', 'unknown', 'declined', 'not_assessed', 'unable_to_assess', 'not_applicable'])

export function isCgraAnswer(value: unknown): value is CgraAnswer {
  if (!value || typeof value !== 'object') return false
  const candidate = value as Partial<CgraAnswer>
  return typeof candidate.questionId === 'string'
    && typeof candidate.recordedAt === 'string'
    && typeof candidate.status === 'string'
    && STATUSES.has(candidate.status)
}

export function migratePrimitiveAnswers(
  legacy: Record<string, unknown>,
  recordedAt = new Date().toISOString(),
): Answers {
  const migrated: Answers = {}
  for (const [questionId, value] of Object.entries(legacy)) {
    if (isCgraAnswer(value)) {
      migrated[questionId] = value
      continue
    }
    if (typeof value === 'string') {
      migrated[questionId] = {
        questionId,
        status: value.trim() ? 'answered' : 'not_assessed',
        ...(value.trim() ? { enteredValue: value } : {}),
        recordedAt,
      }
    } else if (typeof value === 'number' || typeof value === 'boolean') {
      migrated[questionId] = { questionId, status: 'answered', enteredValue: value, recordedAt }
    } else if (Array.isArray(value) && value.every((item) => typeof item === 'string')) {
      migrated[questionId] = {
        questionId,
        status: value.length ? 'answered' : 'not_assessed',
        selectedOptionIds: value,
        recordedAt,
      }
    }
  }
  return migrated
}

export function migrateStoredDraft(value: unknown): StoredDraft | null {
  if (!value || typeof value !== 'object') return null
  const candidate = value as Record<string, unknown>
  if (!candidate.answers || typeof candidate.answers !== 'object' || Array.isArray(candidate.answers)) return null
  const answers = migratePrimitiveAnswers(candidate.answers as Record<string, unknown>)
  const status = typeof candidate.reviewStatus === 'string' ? candidate.reviewStatus : 'draft'
  const validStatuses: ReviewStatus[] = ['draft', 'submitted', 'awaiting-review', 'under-review', 'clarification-requested', 'approved', 'finalized', 'rejected']
  return {
    schemaVersion: DRAFT_SCHEMA_VERSION,
    answers,
    lastSavedAt: typeof candidate.lastSavedAt === 'string'
      ? candidate.lastSavedAt
      : typeof candidate.lastSaved === 'number'
        ? new Date(candidate.lastSaved).toISOString()
        : new Date().toISOString(),
    reviewStatus: validStatuses.includes(status as ReviewStatus) ? status as ReviewStatus : 'draft',
    acknowledgedFlags: Array.isArray(candidate.acknowledgedFlags)
      ? candidate.acknowledgedFlags.filter((item): item is string => typeof item === 'string')
      : [],
    locked: candidate.locked === true || ['submitted', 'awaiting-review', 'under-review', 'approved', 'finalized'].includes(status),
    emergencyResponses: Array.isArray(candidate.emergencyResponses)
      ? candidate.emergencyResponses.filter(isEmergencyResponse)
      : [],
    emergencyCancellations: Array.isArray(candidate.emergencyCancellations)
      ? candidate.emergencyCancellations.filter(isEmergencyCancellation)
      : [],
    workflowEvents: Array.isArray(candidate.workflowEvents)
      ? candidate.workflowEvents.filter(isWorkflowEvent)
      : [],
  }
}

function isEmergencyResponse(value: unknown): value is EmergencyResponseRecord {
  if (!value || typeof value !== 'object') return false
  const candidate = value as Partial<EmergencyResponseRecord>
  return typeof candidate.flagId === 'string'
    && typeof candidate.recordedAt === 'string'
    && typeof candidate.recordedBy === 'string'
}

function isEmergencyCancellation(value: unknown): value is EmergencyCancellationRecord {
  if (!value || typeof value !== 'object') return false
  const candidate = value as Partial<EmergencyCancellationRecord>
  return typeof candidate.flagId === 'string'
    && typeof candidate.cancellationReason === 'string'
    && typeof candidate.at === 'string'
}

function isWorkflowEvent(value: unknown): value is WorkflowEvent {
  if (!value || typeof value !== 'object') return false
  const candidate = value as Partial<WorkflowEvent>
  return typeof candidate.id === 'string'
    && typeof candidate.previousStatus === 'string'
    && typeof candidate.newStatus === 'string'
    && typeof candidate.at === 'string'
}

export function parseStoredDraft(raw: string): StoredDraft | null {
  try {
    return migrateStoredDraft(JSON.parse(raw))
  } catch {
    return null
  }
}
