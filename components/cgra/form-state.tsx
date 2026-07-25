'use client'

import { motion } from 'motion/react'
import {
  ArrowLeft,
  ArrowRight,
  ClipboardCheck,
  Info,
  TriangleAlert,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { useCgra } from '@/lib/cgra/store'
import { SECTIONS } from '@/lib/cgra/sections'
import { visibleQuestions } from '@/lib/cgra/scoring'
import { Panel, StatusBadge } from './primitives'
import { QuestionControl } from './question-control'
import { RedFlagCard } from './red-flag-panel'

export function FormState() {
  const { activeSectionId, setActiveSectionId, answers, redFlags, progressFor, setView } = useCgra()

  const index = SECTIONS.findIndex((s) => s.id === activeSectionId)
  const section = SECTIONS[index] ?? SECTIONS[0]
  const questions = visibleQuestions(section.questions, answers)
  const sectionFlags = redFlags.filter((f) => f.sectionId === section.id)
  const p = progressFor(section.id)

  const prev = SECTIONS[index - 1]
  const next = SECTIONS[index + 1]

  const goPrev = () => {
    if (prev) setActiveSectionId(prev.id)
    else setView('dashboard')
  }
  const goNext = () => {
    if (next) setActiveSectionId(next.id)
    else setView('review')
  }

  return (
    <motion.div
      key={section.id}
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28 }}
      className="flex flex-col gap-5"
    >
      {/* Section header */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="inline-flex size-7 items-center justify-center rounded-lg bg-brand text-xs font-bold text-primary-foreground">
              {section.number}
            </span>
            <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              Domain {section.number} of {SECTIONS.length}
            </p>
          </div>
          <h2 className="mt-2 text-balance text-xl font-bold text-navy md:text-2xl">{section.title}</h2>
          {section.intro ? (
            <p className="mt-1.5 max-w-2xl text-pretty text-sm leading-relaxed text-muted-foreground">
              {section.intro}
            </p>
          ) : null}
        </div>
        <StatusBadge status={p.status} />
      </div>

      {/* Prototype note */}
      {section.note ? (
        <div className="flex items-start gap-2 rounded-xl border border-warning/25 bg-warning/8 p-3 text-xs leading-relaxed text-warning">
          <Info className="mt-0.5 size-3.5 shrink-0" aria-hidden />
          <span>{section.note}</span>
        </div>
      ) : null}

      {/* Section-level red flags */}
      {sectionFlags.length > 0 ? (
        <div className="flex flex-col gap-3">
          {sectionFlags.map((f) => (
            <RedFlagCard key={f.id} flag={f} />
          ))}
        </div>
      ) : null}

      {/* Questions */}
      <Panel className="divide-y divide-border">
        {questions.map((q) => (
          <div key={q.id} className="p-4 sm:p-5">
            <QuestionControl q={q} />
          </div>
        ))}
      </Panel>

      {/* Required missing summary */}
      {p.requiredMissing > 0 ? (
        <p className="flex items-center gap-1.5 text-sm font-medium text-warning">
          <TriangleAlert className="size-4" aria-hidden />
          {p.requiredMissing} required field{p.requiredMissing > 1 ? 's' : ''} remaining in this domain.
        </p>
      ) : null}

      {/* Navigation */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
        <Button variant="outline" size="lg" onClick={goPrev}>
          <ArrowLeft className="size-4" />
          {prev ? prev.shortTitle : 'Dashboard'}
        </Button>
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="lg" onClick={() => setView('review')}>
            <ClipboardCheck className="size-4" />
            Review &amp; submit
          </Button>
          <Button
            size="lg"
            onClick={goNext}
            className={cn(!next && 'bg-brand hover:bg-brand-hover')}
          >
            {next ? next.shortTitle : 'Clinical review'}
            <ArrowRight className="size-4" />
          </Button>
        </div>
      </div>
    </motion.div>
  )
}
