'use client'

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { SECTIONS } from './sections'
import { SEED_ANSWERS } from './seed'
import { computeScores, overallCompletion, sectionProgress } from './scoring'
import { evaluateRedFlags } from './red-flags'
import { LEGACY_STORAGE_KEYS, parseStoredDraft, STORAGE_KEY } from './migrations'
import { canDismissEmergency, submissionGates, transitionWorkflow } from './workflow'
import type {
  ActiveRedFlag,
  Answers,
  AppView,
  EmergencyCancellationRecord,
  EmergencyResponseRecord,
  RedFlagResolutionStatus,
  ReviewStatus,
  WorkflowEvent,
} from './types'

interface FlagAuditState {
  acknowledgedBy?: string
  acknowledgedAt?: string
  resolutionStatus?: RedFlagResolutionStatus
}

interface CgraContextValue {
  answers: Answers
  setAnswer: (id: string, value: Answers[string]) => void
  view: AppView
  setView: (view: AppView) => void
  activeSectionId: string
  setActiveSectionId: (id: string) => void
  lastSaved: number | null
  saving: boolean
  reviewStatus: ReviewStatus
  transitionReview: (status: ReviewStatus, reason?: string) => { ok: boolean; error?: string }
  redFlags: ActiveRedFlag[]
  acknowledgeFlag: (id: string) => void
  acknowledgedFlags: string[]
  scores: ReturnType<typeof computeScores>
  completion: ReturnType<typeof overallCompletion>
  progressFor: (sectionId: string) => ReturnType<typeof sectionProgress>
  submissionGate: ReturnType<typeof submissionGates>
  emergencyFlag: ActiveRedFlag | null
  emergencyOpen: boolean
  openEmergency: (flag?: ActiveRedFlag) => void
  closeEmergency: () => boolean
  recordEmergencyResponse: (record: EmergencyResponseRecord) => void
  cancelEmergency: (record: EmergencyCancellationRecord) => void
  emergencyResponses: EmergencyResponseRecord[]
  emergencyCancellations: EmergencyCancellationRecord[]
  workflowEvents: WorkflowEvent[]
  resetDraft: () => void
}

const CgraContext = createContext<CgraContextValue | null>(null)
const ASSESSOR_ID = 'BF-NUR-018'
const REVIEWER_ID = 'BF-REV-001'

export function CgraProvider({ children }: { children: React.ReactNode }) {
  const [answers, setAnswers] = useState<Answers>(SEED_ANSWERS)
  const [view, setView] = useState<AppView>('dashboard')
  const [activeSectionId, setActiveSectionId] = useState(SECTIONS[0].id)
  const [lastSaved, setLastSaved] = useState<number | null>(null)
  const [saving, setSaving] = useState(false)
  const [reviewStatus, setReviewStatus] = useState<ReviewStatus>('draft')
  const [flagState, setFlagState] = useState<Record<string, FlagAuditState>>({})
  const [emergencyOpen, setEmergencyOpen] = useState(false)
  const [emergencyFlag, setEmergencyFlag] = useState<ActiveRedFlag | null>(null)
  const [emergencyResponses, setEmergencyResponses] = useState<EmergencyResponseRecord[]>([])
  const [emergencyCancellations, setEmergencyCancellations] = useState<EmergencyCancellationRecord[]>([])
  const [workflowEvents, setWorkflowEvents] = useState<WorkflowEvent[]>([])
  const [hydrated, setHydrated] = useState(false)

  useEffect(() => {
    const timer = window.setTimeout(() => {
      let restored = false
      for (const key of [STORAGE_KEY, ...LEGACY_STORAGE_KEYS]) {
        const raw = localStorage.getItem(key)
        if (!raw) continue
        const draft = parseStoredDraft(raw)
        if (!draft) continue
        setAnswers(draft.answers)
        setReviewStatus(draft.reviewStatus)
        setLastSaved(Date.parse(draft.lastSavedAt))
        setFlagState(Object.fromEntries(draft.acknowledgedFlags.map((id) => [id, {
          acknowledgedBy: ASSESSOR_ID,
          acknowledgedAt: draft.lastSavedAt,
          resolutionStatus: 'acknowledged' as const,
        }])))
        setEmergencyResponses(draft.emergencyResponses)
        setEmergencyCancellations(draft.emergencyCancellations)
        setWorkflowEvents(draft.workflowEvents)
        restored = true
        break
      }
      if (!restored) setLastSaved(Date.now())
      setHydrated(true)
    }, 0)
    return () => window.clearTimeout(timer)
  }, [])

  const acknowledgedFlags = useMemo(
    () => Object.entries(flagState).filter(([, state]) => state.acknowledgedAt).map(([id]) => id),
    [flagState],
  )

  useEffect(() => {
    if (!hydrated) return
    const timer = window.setTimeout(() => {
      const now = new Date().toISOString()
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        schemaVersion: 3,
        answers,
        lastSavedAt: now,
        reviewStatus,
        acknowledgedFlags,
        locked: reviewStatus !== 'draft' && reviewStatus !== 'clarification-requested',
        emergencyResponses,
        emergencyCancellations,
        workflowEvents,
      }))
      setLastSaved(Date.parse(now))
      setSaving(false)
    }, 600)
    return () => window.clearTimeout(timer)
  }, [
    acknowledgedFlags,
    answers,
    emergencyCancellations,
    emergencyResponses,
    hydrated,
    reviewStatus,
    workflowEvents,
  ])

  const redFlags = useMemo(() => evaluateRedFlags(answers, flagState), [answers, flagState])
  const scores = useMemo(() => computeScores(answers), [answers])
  const completion = useMemo(() => overallCompletion(answers), [answers])
  const submissionGate = useMemo(() => submissionGates(answers, false, redFlags), [answers, redFlags])
  const automaticEmergencyFlag = redFlags.find(
    (flag) => flag.severity === 'emergency' && flag.resolutionStatus === 'active',
  ) ?? null
  const shownEmergencyFlag = emergencyFlag ?? automaticEmergencyFlag
  const shownEmergencyOpen = emergencyOpen || automaticEmergencyFlag !== null

  const setAnswer = useCallback((id: string, value: Answers[string]) => {
    if (reviewStatus !== 'draft' && reviewStatus !== 'clarification-requested') return
    setSaving(true)
    setAnswers((previous) => {
      if (!value) {
        const next = { ...previous }
        delete next[id]
        return next
      }
      return { ...previous, [id]: { ...value, questionId: id, recordedAt: value.recordedAt || new Date().toISOString() } }
    })
  }, [reviewStatus])

  const acknowledgeFlag = useCallback((id: string) => {
    setSaving(true)
    setFlagState((previous) => ({
      ...previous,
      [id]: {
        ...previous[id],
        acknowledgedBy: ASSESSOR_ID,
        acknowledgedAt: new Date().toISOString(),
        resolutionStatus: 'acknowledged',
      },
    }))
  }, [])

  const transitionReview = useCallback((newStatus: ReviewStatus, reason?: string) => {
    try {
      setSaving(true)
      const reviewerTransition = ['under-review', 'clarification-requested', 'approved', 'rejected', 'finalized'].includes(newStatus)
      const event = transitionWorkflow({
        currentStatus: reviewStatus,
        newStatus,
        actorId: reviewerTransition ? REVIEWER_ID : ASSESSOR_ID,
        actorRole: reviewerTransition ? 'reviewer' : 'assessor',
        assessorId: ASSESSOR_ID,
        reason,
        gates: submissionGate,
      })
      if (newStatus === 'submitted') {
        const queued = transitionWorkflow({
          currentStatus: 'submitted',
          newStatus: 'awaiting-review',
          actorId: ASSESSOR_ID,
          actorRole: 'assessor',
          assessorId: ASSESSOR_ID,
        })
        setWorkflowEvents((events) => [...events, event, queued])
        setReviewStatus('awaiting-review')
      } else {
        setWorkflowEvents((events) => [...events, event])
        setReviewStatus(newStatus)
      }
      return { ok: true }
    } catch (error) {
      return { ok: false, error: error instanceof Error ? error.message : 'Workflow transition failed.' }
    }
  }, [reviewStatus, submissionGate])

  const openEmergency = useCallback((flag?: ActiveRedFlag) => {
    if (flag) setEmergencyFlag(flag)
    setEmergencyOpen(true)
  }, [])

  const closeEmergency = useCallback(() => {
    if (!shownEmergencyFlag) {
      setEmergencyOpen(false)
      return true
    }
    const resolved = canDismissEmergency(shownEmergencyFlag.id, emergencyResponses, emergencyCancellations)
    if (!resolved) return false
    setEmergencyOpen(false)
    return true
  }, [emergencyCancellations, emergencyResponses, shownEmergencyFlag])

  const recordEmergencyResponse = useCallback((record: EmergencyResponseRecord) => {
    setSaving(true)
    setEmergencyResponses((records) => [...records, record])
    setFlagState((previous) => ({
      ...previous,
      [record.flagId]: {
        acknowledgedBy: record.recordedBy,
        acknowledgedAt: record.recordedAt,
        resolutionStatus: 'action_in_progress',
      },
    }))
    setEmergencyOpen(false)
  }, [])

  const cancelEmergency = useCallback((record: EmergencyCancellationRecord) => {
    setSaving(true)
    setEmergencyCancellations((records) => [...records, record])
    setFlagState((previous) => ({
      ...previous,
      [record.flagId]: {
        acknowledgedBy: record.authorizedUser,
        acknowledgedAt: record.at,
        resolutionStatus: 'closed',
      },
    }))
    setEmergencyOpen(false)
  }, [])

  const progressFor = useCallback(
    (sectionId: string) => sectionProgress(sectionId, answers, redFlags),
    [answers, redFlags],
  )

  const resetDraft = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY)
    setAnswers(SEED_ANSWERS)
    setReviewStatus('draft')
    setFlagState({})
    setEmergencyResponses([])
    setEmergencyCancellations([])
    setWorkflowEvents([])
    setLastSaved(Date.now())
  }, [])

  return (
    <CgraContext.Provider value={{
      answers,
      setAnswer,
      view,
      setView,
      activeSectionId,
      setActiveSectionId,
      lastSaved,
      saving,
      reviewStatus,
      transitionReview,
      redFlags,
      acknowledgeFlag,
      acknowledgedFlags,
      scores,
      completion,
      progressFor,
      submissionGate,
      emergencyFlag: shownEmergencyFlag,
      emergencyOpen: shownEmergencyOpen,
      openEmergency,
      closeEmergency,
      recordEmergencyResponse,
      cancelEmergency,
      emergencyResponses,
      emergencyCancellations,
      workflowEvents,
      resetDraft,
    }}>
      {children}
    </CgraContext.Provider>
  )
}

export function useCgra() {
  const context = useContext(CgraContext)
  if (!context) throw new Error('useCgra must be used within CgraProvider')
  return context
}
