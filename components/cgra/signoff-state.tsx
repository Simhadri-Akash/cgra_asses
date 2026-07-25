'use client'

import { useState } from 'react'
import { motion } from 'motion/react'
import {
  ArrowLeft,
  Check,
  CircleCheckBig,
  MessageSquareWarning,
  ShieldCheck,
  Signature,
  X,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { useCgra } from '@/lib/cgra/store'
import { CONDUCTED_BY, REVIEWER } from '@/lib/cgra/context-data'
import { Panel } from './primitives'

type Decision = 'approved' | 'clarification-requested' | 'rejected'

const decisions: {
  id: Decision
  label: string
  desc: string
  icon: typeof Check
  tone: string
  ring: string
}[] = [
  {
    id: 'approved',
    label: 'Approve assessment',
    desc: 'Findings validated. Care plan may proceed.',
    icon: CircleCheckBig,
    tone: 'text-success',
    ring: 'data-[selected=true]:border-success data-[selected=true]:bg-success/8',
  },
  {
    id: 'clarification-requested',
    label: 'Request clarification',
    desc: 'Return to assessor for additional detail.',
    icon: MessageSquareWarning,
    tone: 'text-warning',
    ring: 'data-[selected=true]:border-warning data-[selected=true]:bg-warning/8',
  },
  {
    id: 'rejected',
    label: 'Reject with reason',
    desc: 'Assessment cannot be accepted as submitted.',
    icon: X,
    tone: 'text-high-risk',
    ring: 'data-[selected=true]:border-high-risk data-[selected=true]:bg-high-risk/8',
  },
]

export function SignoffState() {
  const { setView, reviewStatus, transitionReview, scores, redFlags, submissionGate } = useCgra()
  const [decision, setDecision] = useState<Decision | null>(
    reviewStatus === 'approved' || reviewStatus === 'rejected' || reviewStatus === 'clarification-requested'
      ? (reviewStatus as Decision)
      : null,
  )
  const [note, setNote] = useState('')
  const needsNote = decision === 'clarification-requested' || decision === 'rejected'
  const decisionRecorded = reviewStatus === 'approved' || reviewStatus === 'rejected' || reviewStatus === 'finalized'
  const accepted = reviewStatus === 'approved' || reviewStatus === 'finalized'

  const confirm = () => {
    if (!decision) return
    transitionReview(decision, note)
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="flex flex-col gap-5"
    >
      <div>
        <p className="text-sm font-semibold uppercase tracking-[0.12em] text-brand">Consultant review</p>
        <h2 className="mt-1 text-balance text-2xl font-bold text-navy md:text-3xl">Clinical sign-off</h2>
        <p className="mt-2 max-w-2xl text-pretty leading-relaxed text-muted-foreground">
          Reviewed by <span className="font-semibold text-navy">{REVIEWER.name}</span>, {REVIEWER.role}.
          Record the clinical decision to complete the responsibility chain.
        </p>
      </div>

      {/* Snapshot */}
      <Panel className="grid gap-3 p-4 sm:grid-cols-3">
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Composite score</p>
          <p className="mt-0.5 text-xl font-bold tabular-nums text-navy">
            {scores.total}
            <span className="text-sm text-muted-foreground">/100</span> · {scores.classification.label}
          </p>
        </div>
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Red flags</p>
          <p className={cn('mt-0.5 text-xl font-bold tabular-nums', redFlags.length > 0 ? 'text-high-risk' : 'text-navy')}>
            {redFlags.length}
          </p>
        </div>
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Assessor</p>
          <p className="mt-0.5 text-sm font-semibold text-navy">{CONDUCTED_BY.name}</p>
          <p className="font-mono text-xs text-muted-foreground">{CONDUCTED_BY.professionalId}</p>
        </div>
      </Panel>

      {decisionRecorded ? (
        <Panel
          className={cn(
            'flex items-start gap-3 p-5',
            accepted ? 'border-success/30 bg-success/5' : 'border-high-risk/30 bg-high-risk/5',
          )}
        >
          <span
            className={cn(
              'grid size-10 shrink-0 place-items-center rounded-xl',
              accepted ? 'bg-success/15 text-success' : 'bg-high-risk/15 text-high-risk',
            )}
          >
            {accepted ? <ShieldCheck className="size-5" /> : <X className="size-5" />}
          </span>
          <div>
            <p className="font-semibold text-navy">
              {reviewStatus === 'approved' || reviewStatus === 'finalized' ? 'Assessment approved' : 'Assessment rejected'}
            </p>
            <p className="mt-0.5 text-sm text-muted-foreground">
              Signed off by {REVIEWER.name} · {new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}
            </p>
            <p className="mt-2 flex items-center gap-1.5 text-sm text-navy">
              <Signature className="size-4 text-brand" aria-hidden />
              Digitally signed (prototype)
            </p>
          </div>
        </Panel>
      ) : (
        <>
          <div className="grid gap-3 sm:grid-cols-3">
            {decisions.map((d) => {
              const Icon = d.icon
              return (
                <button
                  key={d.id}
                  type="button"
                  data-selected={decision === d.id}
                  onClick={() => setDecision(d.id)}
                  className={cn(
                    'flex flex-col gap-2 rounded-2xl border border-border bg-card p-4 text-left transition-all',
                    'hover:border-brand/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background',
                    d.ring,
                  )}
                >
                  <span className={cn('grid size-9 place-items-center rounded-xl bg-muted', d.tone)}>
                    <Icon className="size-5" aria-hidden />
                  </span>
                  <span className="font-semibold text-navy">{d.label}</span>
                  <span className="text-xs leading-relaxed text-muted-foreground">{d.desc}</span>
                </button>
              )
            })}
          </div>

          {needsNote ? (
            <div>
              <label htmlFor="reviewer-note" className="text-sm font-semibold text-navy">
                {decision === 'rejected' ? 'Reason for rejection' : 'Clarification requested'}
                <span className="ml-1 text-high-risk">*</span>
              </label>
              <textarea
                id="reviewer-note"
                rows={3}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Provide specific clinical guidance for the assessor…"
                className="mt-1.5 w-full resize-y rounded-xl border border-border bg-background px-3 py-2 text-sm leading-relaxed text-navy outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/40"
              />
            </div>
          ) : null}

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
            <Button variant="outline" size="lg" onClick={() => setView('result')}>
              <ArrowLeft className="size-4" />
              Back to result
            </Button>
            <Button
              size="lg"
              disabled={!decision || (needsNote && note.trim() === '')}
              onClick={confirm}
              className="bg-brand hover:bg-brand-hover"
            >
              <Signature className="size-4" />
              Record decision
            </Button>
          </div>
        </>
      )}

      {decisionRecorded ? (
        <div className="flex flex-wrap justify-end gap-2">
          {reviewStatus === 'approved' ? (
            <Button
              size="lg"
              disabled={!submissionGate.allowed}
              onClick={() => transitionReview('finalized')}
              className="bg-brand hover:bg-brand-hover"
            >
              Finalize assessment
            </Button>
          ) : null}
          <Button variant="ghost" size="lg" onClick={() => setView('dashboard')}>
            Return to dashboard
          </Button>
        </div>
      ) : null}
    </motion.div>
  )
}
