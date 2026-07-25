'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'motion/react'
import { ChevronDown, Stethoscope, User, UserCheck, Users } from 'lucide-react'
import { cn } from '@/lib/utils'
import {
  CONDUCTED_BY,
  ELDER,
  RESPONDENTS,
  REVIEWER,
  REVIEW_STATUS_OPTIONS,
} from '@/lib/cgra/context-data'
import { useCgra } from '@/lib/cgra/store'
import { SectionLabel } from './primitives'
import type { ReviewStatus } from '@/lib/cgra/types'

const reviewTone: Record<ReviewStatus, string> = {
  draft: 'bg-muted text-muted-foreground border-border',
  submitted: 'bg-brand-soft text-brand border-brand/25',
  'awaiting-review': 'bg-brand-soft text-brand border-brand/25',
  'under-review': 'bg-brand-soft text-brand border-brand/25',
  'clarification-requested': 'bg-warning/10 text-warning border-warning/25',
  approved: 'bg-success/10 text-success border-success/25',
  finalized: 'bg-success/10 text-success border-success/25',
  rejected: 'bg-high-risk/10 text-high-risk border-high-risk/25',
}

function Field({
  icon: Icon,
  label,
  children,
}: {
  icon: typeof User
  label: string
  children: React.ReactNode
}) {
  return (
    <div className="flex flex-col gap-2 rounded-xl border border-border bg-background/50 p-3.5">
      <div className="flex items-center gap-2">
        <span className="grid size-7 place-items-center rounded-lg bg-brand-soft text-brand">
          <Icon className="size-4" aria-hidden />
        </span>
        <SectionLabel>{label}</SectionLabel>
      </div>
      <div className="text-sm leading-relaxed">{children}</div>
    </div>
  )
}

function PanelBody() {
  const { reviewStatus } = useCgra()
  const reviewLabel = REVIEW_STATUS_OPTIONS.find((o) => o.value === reviewStatus)?.label ?? ''

  return (
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      <Field icon={Stethoscope} label="Conducted by">
        <p className="font-semibold text-navy">{CONDUCTED_BY.name}</p>
        <p className="text-muted-foreground">{CONDUCTED_BY.role}</p>
        <p className="mt-1 font-mono text-xs text-muted-foreground">{CONDUCTED_BY.professionalId}</p>
        <p className="text-xs text-muted-foreground">{CONDUCTED_BY.mode}</p>
      </Field>

      <Field icon={User} label="Assessment for">
        <p className="font-semibold text-navy">{ELDER.name}</p>
        <p className="text-muted-foreground">Age {ELDER.age}</p>
        <p className="mt-1 font-mono text-xs text-muted-foreground">{ELDER.memberId}</p>
        <p className="text-xs text-muted-foreground">Living: {ELDER.living}</p>
      </Field>

      <Field icon={Users} label="Information provided by">
        <p className="font-semibold text-navy">{RESPONDENTS.primary}</p>
        <p className="mt-2 text-xs text-muted-foreground">
          Source is retained for every response.
        </p>
      </Field>

      <Field icon={UserCheck} label="Reviewed by">
        <p className="font-semibold text-navy">{REVIEWER.name}</p>
        <p className="text-xs text-muted-foreground">{REVIEWER.role}</p>
        <span className={cn('mt-2 inline-flex rounded-lg border px-2.5 py-1.5 text-xs font-semibold', reviewTone[reviewStatus])}>
          {reviewLabel}
        </span>
        <span className="sr-only">Current review status: {reviewLabel}</span>
      </Field>
    </div>
  )
}

export function ResponsibilityPanel() {
  const [open, setOpen] = useState(false)

  return (
    <section aria-label="Assessment team and responsibility">
      {/* Mobile: collapsible */}
      <div className="lg:hidden">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          className="flex w-full items-center justify-between rounded-2xl border border-border bg-card px-4 py-3 text-left shadow-sm"
        >
          <span className="text-sm font-semibold text-navy">Assessment team and responsibility</span>
          <ChevronDown
            className={cn('size-4 text-muted-foreground transition-transform', open && 'rotate-180')}
            aria-hidden
          />
        </button>
        <AnimatePresence initial={false}>
          {open && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              className="overflow-hidden"
            >
              <div className="pt-3">
                <PanelBody />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Desktop: always visible */}
      <div className="hidden lg:block">
        <PanelBody />
      </div>
    </section>
  )
}
