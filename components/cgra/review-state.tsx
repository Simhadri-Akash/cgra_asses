'use client'

import { motion } from 'motion/react'
import {
  ArrowLeft,
  Check,
  CircleAlert,
  ClipboardCheck,
  PenLine,
  Send,
  ShieldAlert,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { useCgra } from '@/lib/cgra/store'
import { SECTIONS } from '@/lib/cgra/sections'
import { CONDUCTED_BY, PROTOTYPE_NOTICE } from '@/lib/cgra/context-data'
import { Panel, SeverityBadge, StatusBadge, statusConfig } from './primitives'

export function ReviewState() {
  const {
    setView,
    setActiveSectionId,
    progressFor,
    completion,
    scores,
    redFlags,
    setReviewStatus,
  } = useCgra()

  const sectionStates = SECTIONS.map((s) => ({ section: s, p: progressFor(s.id) }))
  const totalRequiredMissing = sectionStates.reduce((a, s) => a + s.p.requiredMissing, 0)
  const unacknowledgedFlags = redFlags.filter((f) => !f.acknowledged)
  const canSubmit = totalRequiredMissing === 0

  const submit = () => {
    setReviewStatus('awaiting-review')
    setView('result')
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28 }}
      className="flex flex-col gap-5"
    >
      <div>
        <p className="text-sm font-semibold uppercase tracking-[0.12em] text-brand">Step 17</p>
        <h2 className="mt-1 text-balance text-2xl font-bold text-navy md:text-3xl">
          Clinical review and submission
        </h2>
        <p className="mt-2 max-w-2xl text-pretty leading-relaxed text-muted-foreground">
          Confirm every domain is complete and clinical red flags are acknowledged before submitting for
          consultant review.
        </p>
      </div>

      {/* Readiness summary */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Panel className="p-4">
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Completion</p>
          <p className="mt-1 text-2xl font-bold tabular-nums text-navy">{completion.percent}%</p>
          <p className="text-xs text-muted-foreground">
            {completion.answered} of {completion.total} visible fields
          </p>
        </Panel>
        <Panel className={cn('p-4', totalRequiredMissing > 0 && 'border-warning/30 bg-warning/5')}>
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Required missing</p>
          <p
            className={cn(
              'mt-1 text-2xl font-bold tabular-nums',
              totalRequiredMissing > 0 ? 'text-warning' : 'text-success',
            )}
          >
            {totalRequiredMissing}
          </p>
          <p className="text-xs text-muted-foreground">Must be zero to submit</p>
        </Panel>
        <Panel className={cn('p-4', unacknowledgedFlags.length > 0 && 'border-high-risk/30 bg-high-risk/5')}>
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Red flags</p>
          <p
            className={cn(
              'mt-1 text-2xl font-bold tabular-nums',
              redFlags.length > 0 ? 'text-high-risk' : 'text-navy',
            )}
          >
            {redFlags.length}
          </p>
          <p className="text-xs text-muted-foreground">
            {unacknowledgedFlags.length} unacknowledged
          </p>
        </Panel>
      </div>

      {/* Red flags to acknowledge */}
      {redFlags.length > 0 ? (
        <Panel className="p-4">
          <div className="mb-3 flex items-center gap-2">
            <ShieldAlert className="size-4 text-high-risk" aria-hidden />
            <h3 className="text-sm font-semibold text-navy">Clinical red flags</h3>
          </div>
          <ul className="flex flex-col gap-2">
            {redFlags.map((f) => (
              <li
                key={f.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-background/60 p-2.5"
              >
                <div className="flex items-center gap-2">
                  <SeverityBadge severity={f.severity} />
                  <span className="text-sm font-medium text-navy">{f.trigger}</span>
                </div>
                {f.acknowledged ? (
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-success">
                    <Check className="size-3.5" aria-hidden /> Acknowledged
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setActiveSectionId(f.sectionId)
                      setView('form')
                    }}
                    className="text-xs font-semibold text-brand hover:underline"
                  >
                    Review in {SECTIONS.find((s) => s.id === f.sectionId)?.shortTitle}
                  </button>
                )}
              </li>
            ))}
          </ul>
        </Panel>
      ) : null}

      {/* Domain checklist */}
      <Panel className="p-4">
        <h3 className="mb-3 text-sm font-semibold text-navy">Domain completeness</h3>
        <ul className="grid gap-1.5 sm:grid-cols-2">
          {sectionStates.map(({ section, p }) => {
            const cfg = statusConfig[p.status]
            const Icon = cfg.Icon
            return (
              <li key={section.id}>
                <button
                  type="button"
                  onClick={() => {
                    setActiveSectionId(section.id)
                    setView('form')
                  }}
                  className="flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left transition-colors hover:bg-muted/60"
                >
                  <span className="flex min-w-0 items-center gap-2">
                    <Icon className={cn('size-4 shrink-0', cfg.text)} aria-hidden />
                    <span className="truncate text-sm font-medium text-navy">
                      {section.number}. {section.shortTitle}
                    </span>
                  </span>
                  <StatusBadge status={p.status} />
                </button>
              </li>
            )
          })}
        </ul>
      </Panel>

      {/* Risk snapshot */}
      <Panel className="p-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-navy">Prototype risk snapshot</h3>
          <span
            className={cn(
              'rounded-full border px-2.5 py-1 text-xs font-semibold',
              scores.classification.tone === 'success' && 'border-success/25 bg-success/10 text-success',
              scores.classification.tone === 'warning' && 'border-warning/25 bg-warning/10 text-warning',
              scores.classification.tone === 'high-risk' && 'border-high-risk/25 bg-high-risk/10 text-high-risk',
              scores.classification.tone === 'emergency' && 'border-emergency/25 bg-emergency/10 text-emergency',
            )}
          >
            {scores.classification.label} · {scores.total}/100
          </span>
        </div>
        <p className="mt-2 flex items-start gap-1.5 text-xs leading-relaxed text-muted-foreground">
          <CircleAlert className="mt-0.5 size-3.5 shrink-0" aria-hidden />
          {PROTOTYPE_NOTICE}
        </p>
      </Panel>

      {/* Attestation + submit */}
      <Panel className="p-4">
        <div className="flex items-start gap-2">
          <PenLine className="mt-0.5 size-4 text-brand" aria-hidden />
          <p className="text-sm leading-relaxed text-navy">
            I, <span className="font-semibold">{CONDUCTED_BY.name}</span> ({CONDUCTED_BY.professionalId}),
            attest that this assessment reflects the elder&apos;s condition to the best of my professional
            judgement at the time of assessment.
          </p>
        </div>
      </Panel>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
        <Button variant="outline" size="lg" onClick={() => setView('form')}>
          <ArrowLeft className="size-4" />
          Back to assessment
        </Button>
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="lg" onClick={() => setView('dashboard')}>
            <ClipboardCheck className="size-4" />
            Dashboard
          </Button>
          <Button size="lg" disabled={!canSubmit} onClick={submit} className="bg-brand hover:bg-brand-hover">
            <Send className="size-4" />
            Submit for clinical review
          </Button>
        </div>
      </div>
      {!canSubmit ? (
        <p className="-mt-2 text-right text-xs font-medium text-warning">
          Complete {totalRequiredMissing} required field{totalRequiredMissing > 1 ? 's' : ''} to enable submission.
        </p>
      ) : null}
    </motion.div>
  )
}
