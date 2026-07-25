'use client'

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { SECTIONS } from './sections'
import { SEED_ANSWERS } from './seed'
import { computeRedFlags, computeScores, overallCompletion, sectionProgress } from './scoring'
import type { ActiveRedFlag, Answers, AppView, ReviewStatus } from './types'

const STORAGE_KEY = 'befine-cgra-draft-v2'

interface StoredState {
  answers: Answers
  lastSaved: number
  reviewStatus: ReviewStatus
  acknowledgedFlags: string[]
}

interface CgraContextValue {
  answers: Answers
  setAnswer: (id: string, value: Answers[string]) => void
  view: AppView
  setView: (v: AppView) => void
  activeSectionId: string
  setActiveSectionId: (id: string) => void
  lastSaved: number | null
  saving: boolean
  reviewStatus: ReviewStatus
  setReviewStatus: (s: ReviewStatus) => void
  redFlags: ActiveRedFlag[]
  acknowledgeFlag: (id: string) => void
  acknowledgedFlags: string[]
  scores: ReturnType<typeof computeScores>
  completion: ReturnType<typeof overallCompletion>
  progressFor: (sectionId: string) => ReturnType<typeof sectionProgress>
  emergencyFlag: ActiveRedFlag | null
  emergencyOpen: boolean
  openEmergency: (flag?: ActiveRedFlag) => void
  closeEmergency: () => void
  resetDraft: () => void
}

const CgraContext = createContext<CgraContextValue | null>(null)

export function CgraProvider({ children }: { children: React.ReactNode }) {
  const [answers, setAnswers] = useState<Answers>(SEED_ANSWERS)
  const [view, setView] = useState<AppView>('dashboard')
  const [activeSectionId, setActiveSectionId] = useState<string>(SECTIONS[0].id)
  const [lastSaved, setLastSaved] = useState<number | null>(Date.now() - 18000)
  const [saving, setSaving] = useState(false)
  const [reviewStatus, setReviewStatus] = useState<ReviewStatus>('not-submitted')
  const [acknowledgedFlags, setAcknowledgedFlags] = useState<string[]>([])
  const [emergencyOpen, setEmergencyOpen] = useState(false)
  const [emergencyFlag, setEmergencyFlag] = useState<ActiveRedFlag | null>(null)
  const [hydrated, setHydrated] = useState(false)
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  // Hydrate from localStorage
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY)
      if (raw) {
        const parsed: StoredState = JSON.parse(raw)
        if (parsed.answers) setAnswers(parsed.answers)
        if (parsed.lastSaved) setLastSaved(parsed.lastSaved)
        if (parsed.reviewStatus) setReviewStatus(parsed.reviewStatus)
        if (parsed.acknowledgedFlags) setAcknowledgedFlags(parsed.acknowledgedFlags)
      }
    } catch {
      /* ignore corrupt draft */
    }
    setHydrated(true)
  }, [])

  const persist = useCallback(
    (next: Partial<StoredState>) => {
      setSaving(true)
      if (saveTimer.current) clearTimeout(saveTimer.current)
      saveTimer.current = setTimeout(() => {
        try {
          const payload: StoredState = {
            answers,
            lastSaved: Date.now(),
            reviewStatus,
            acknowledgedFlags,
            ...next,
          }
          localStorage.setItem(STORAGE_KEY, JSON.stringify(payload))
          setLastSaved(payload.lastSaved)
        } catch {
          /* storage may be unavailable */
        }
        setSaving(false)
      }, 600)
    },
    [answers, reviewStatus, acknowledgedFlags],
  )

  const redFlags = useMemo(() => {
    const flags = computeRedFlags(answers)
    return flags.map((f) => ({ ...f, acknowledged: acknowledgedFlags.includes(f.id) }))
  }, [answers, acknowledgedFlags])

  const scores = useMemo(() => computeScores(answers), [answers])
  const completion = useMemo(() => overallCompletion(answers), [answers])
  const progressFor = useCallback(
    (sectionId: string) => sectionProgress(sectionId, answers, redFlags),
    [answers, redFlags],
  )

  const setAnswer = useCallback(
    (id: string, value: Answers[string]) => {
      setAnswers((prev) => {
        const next = { ...prev, [id]: value }
        // check for emergency flag freshly triggered
        const before = computeRedFlags(prev).find((f) => f.questionId === id && f.severity === 'emergency')
        const after = computeRedFlags(next).find((f) => f.questionId === id && f.severity === 'emergency')
        if (after && !before) {
          setEmergencyFlag(after)
          setEmergencyOpen(true)
        }
        if (hydrated) persist({ answers: next })
        return next
      })
    },
    [hydrated, persist],
  )

  const acknowledgeFlag = useCallback(
    (id: string) => {
      setAcknowledgedFlags((prev) => {
        if (prev.includes(id)) return prev
        const next = [...prev, id]
        persist({ acknowledgedFlags: next })
        return next
      })
    },
    [persist],
  )

  const handleSetReviewStatus = useCallback(
    (s: ReviewStatus) => {
      setReviewStatus(s)
      persist({ reviewStatus: s })
    },
    [persist],
  )

  const openEmergency = useCallback((flag?: ActiveRedFlag) => {
    if (flag) setEmergencyFlag(flag)
    setEmergencyOpen(true)
  }, [])
  const closeEmergency = useCallback(() => setEmergencyOpen(false), [])

  const resetDraft = useCallback(() => {
    try {
      localStorage.removeItem(STORAGE_KEY)
    } catch {
      /* ignore */
    }
    setAnswers(SEED_ANSWERS)
    setReviewStatus('not-submitted')
    setAcknowledgedFlags([])
    setLastSaved(Date.now())
  }, [])

  const value: CgraContextValue = {
    answers,
    setAnswer,
    view,
    setView,
    activeSectionId,
    setActiveSectionId,
    lastSaved,
    saving,
    reviewStatus,
    setReviewStatus: handleSetReviewStatus,
    redFlags,
    acknowledgeFlag,
    acknowledgedFlags,
    scores,
    completion,
    progressFor,
    emergencyFlag,
    emergencyOpen,
    openEmergency,
    closeEmergency,
    resetDraft,
  }

  return <CgraContext.Provider value={value}>{children}</CgraContext.Provider>
}

export function useCgra() {
  const ctx = useContext(CgraContext)
  if (!ctx) throw new Error('useCgra must be used within CgraProvider')
  return ctx
}
