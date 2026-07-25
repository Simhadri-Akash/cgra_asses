import type { ActorRole, ReviewStatus } from './types'

export function canEdit(role: ActorRole, status: ReviewStatus): boolean {
  return role === 'assessor' && (status === 'draft' || status === 'clarification-requested')
}

export function canReview(role: ActorRole): boolean {
  return role === 'reviewer' || role === 'medical_director'
}

export function canOverride(role: ActorRole): boolean {
  return role === 'reviewer' || role === 'medical_director'
}

export function canFinalize(role: ActorRole): boolean {
  return role === 'reviewer' || role === 'medical_director'
}

export function canSelfApprove(actorId: string, assessorId: string): boolean {
  return actorId !== assessorId
}
