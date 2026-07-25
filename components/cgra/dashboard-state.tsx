'use client'

import { motion } from 'motion/react'
import {
  Activity,
  ArrowRight,
  Bone,
  Brain,
  ClipboardCheck,
  ClipboardList,
  Eye,
  Footprints,
  HeartHandshake,
  HeartPulse,
  Home,
  ListChecks,
  Pill,
  ShieldAlert,
  Siren,
  Stethoscope,
  User,
  Utensils,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { useCgra } from '@/lib/cgra/store'
import { SECTIONS } from '@/lib/cgra/sections'
import { ELDER, EXISTING_CONCERNS } from '@/lib/cgra/context-data'
import { Panel, ProgressBar, StatusBadge, statusConfig } from './primitives'

const sectionIcons: Record<string, typeof User> = {
  member: User,
  vitals: HeartPulse,
  'domain-a': Stethoscope,
  'domain-b': Pill,
  'domain-c-adl': Activity,
  'domain-c-iadl': ClipboardCheck,
  'domain-d': Footprints,
  'domain-e': Brain,
  'domain-f': Utensils,
  'domain-g': Eye,
  'domain-h': Bone,
  'domain-i': Home,
  'domain-j': Siren,
  'domain-k': ClipboardCheck,
  safeguarding: ShieldAlert,
  priorities: HeartHandshake,
}

export function DashboardState() {
  const { setView, setActiveSectionId, progressFor, completion, redFlags } = useCgra()

  const completed = SECTIONS.filter((s) => progressFor(s.id).status === 'completed').length
  const activeRedFlags = redFlags.length

  const openSection = (id: string) => {
    setActiveSectionId(id)
    setView('form')
  }

  const firstIncomplete = SECTIONS.find((s) => progressFor(s.id).status !== 'completed') ?? SECTIONS[0]

  return (
    <div className="flex flex-col gap-6">
      {/* Intro */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <p className="text-sm font-semibold uppercase tracking-[0.12em] text-brand">
          Comprehensive Geriatric Risk Assessment
        </p>
        <h2 className="mt-2 text-balance text-2xl font-bold text-navy md:text-3xl">
          Baseline assessment for {ELDER.name}
        </h2>
        <p className="mt-2 max-w-2xl text-pretty leading-relaxed text-muted-foreground">
          A structured, multi-domain clinical review to surface health, functional and safety risks.
          Complete each domain in any order — progress, scoring and clinical flags update automatically as
          you work.
        </p>
      </motion.div>

      {/* Summary stats */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Panel className="p-5">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <ListChecks className="size-4" aria-hidden />
            Domains completed
          </div>
          <p className="mt-2 text-3xl font-bold tabular-nums text-navy">
            {completed}
            <span className="text-lg text-muted-foreground">/{SECTIONS.length}</span>
          </p>
        </Panel>
        <Panel className="p-5">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <ClipboardCheck className="size-4" aria-hidden />
            Overall completion
          </div>
          <p className="mt-2 text-3xl font-bold tabular-nums text-navy">{completion.percent}%</p>
          <ProgressBar value={completion.percent} className="mt-3 h-1.5" />
        </Panel>
        <Panel
          className={cn('p-5', activeRedFlags > 0 && 'border-high-risk/30 bg-high-risk/5')}
        >
          <div
            className={cn(
              'flex items-center gap-2 text-sm',
              activeRedFlags > 0 ? 'text-high-risk' : 'text-muted-foreground',
            )}
          >
            <ShieldAlert className="size-4" aria-hidden />
            Active red flags
          </div>
          <p
            className={cn(
              'mt-2 text-3xl font-bold tabular-nums',
              activeRedFlags > 0 ? 'text-high-risk' : 'text-navy',
            )}
          >
            {activeRedFlags}
          </p>
        </Panel>
      </div>

      {/* Existing concerns */}
      <Panel className="p-4">
        <p className="text-[0.7rem] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
          Known concerns on file
        </p>
        <div className="mt-2.5 flex flex-wrap gap-2">
          {EXISTING_CONCERNS.map((c) => (
            <span
              key={c}
              className="inline-flex items-center rounded-full border border-border bg-background/60 px-2.5 py-1 text-xs font-medium text-navy"
            >
              {c}
            </span>
          ))}
        </div>
      </Panel>

      {/* Continue CTA */}
      <button
        type="button"
        onClick={() => openSection(firstIncomplete.id)}
        className="group flex items-center justify-between gap-3 rounded-2xl border border-brand/25 bg-brand-soft px-5 py-4 text-left transition-colors hover:bg-brand/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
      >
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-brand">
            {completion.percent === 0 ? 'Begin assessment' : 'Continue where you left off'}
          </p>
          <p className="mt-0.5 font-semibold text-navy">
            {firstIncomplete.number}. {firstIncomplete.title}
          </p>
        </div>
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-brand text-primary-foreground transition-transform group-hover:translate-x-0.5">
          <ArrowRight className="size-5" aria-hidden />
        </span>
      </button>

      {/* Domain grid */}
      <div>
        <h3 className="mb-3 text-sm font-semibold text-navy">Assessment domains</h3>
        <div className="grid gap-3 md:grid-cols-2">
          {SECTIONS.map((section, i) => {
            const p = progressFor(section.id)
            const Icon = sectionIcons[section.id] ?? ClipboardList
            const status = statusConfig[p.status]
            return (
              <motion.button
                key={section.id}
                type="button"
                onClick={() => openSection(section.id)}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: Math.min(i * 0.03, 0.3) }}
                className={cn(
                  'group flex flex-col rounded-2xl border border-border bg-card p-4 text-left transition-all',
                  'hover:border-brand/40 hover:shadow-[0_10px_30px_-16px_rgba(18,32,86,0.35)]',
                  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background',
                )}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span
                      className={cn(
                        'grid size-10 shrink-0 place-items-center rounded-xl',
                        status.bg,
                      )}
                    >
                      <Icon className={cn('size-5', status.text)} aria-hidden />
                    </span>
                    <div className="min-w-0">
                      <p className="text-[0.7rem] font-medium text-muted-foreground">
                        Domain {section.number}
                      </p>
                      <h4 className="truncate font-semibold text-navy">{section.shortTitle}</h4>
                    </div>
                  </div>
                  <StatusBadge status={p.status} />
                </div>

                {section.intro ? (
                  <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
                    {section.intro}
                  </p>
                ) : null}

                <div className="mt-3 flex items-center gap-2">
                  <ProgressBar
                    value={p.total ? (p.answered / p.total) * 100 : 0}
                    className="h-1.5"
                    tone={p.status === 'completed' ? 'success' : 'brand'}
                  />
                  <span className="shrink-0 text-[0.7rem] font-medium tabular-nums text-muted-foreground">
                    {p.answered}/{p.total}
                  </span>
                </div>

                <div className="mt-3 flex items-center justify-between">
                  {p.hasRedFlag ? (
                    <span className="inline-flex items-center gap-1.5 rounded-md bg-high-risk/10 px-2 py-1 text-xs font-semibold text-high-risk">
                      <ShieldAlert className="size-3.5" aria-hidden />
                      Red flag
                    </span>
                  ) : (
                    <span />
                  )}
                  <span className="flex items-center gap-1.5 text-sm font-medium text-brand">
                    {p.status === 'not-started'
                      ? 'Begin'
                      : p.status === 'completed'
                        ? 'Review'
                        : 'Continue'}
                    <ArrowRight
                      className="size-4 transition-transform group-hover:translate-x-0.5"
                      aria-hidden
                    />
                  </span>
                </div>
              </motion.button>
            )
          })}
        </div>
      </div>
    </div>
  )
}
