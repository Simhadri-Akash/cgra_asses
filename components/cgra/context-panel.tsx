'use client'

import { motion } from 'motion/react'
import { Info, Siren, TriangleAlert } from 'lucide-react'
import { cn } from '@/lib/utils'
import { CLINICAL_CONTEXT, ELDER, PROTOTYPE_NOTICE, REVIEWER } from '@/lib/cgra/context-data'
import { REVIEW_STATUS_OPTIONS } from '@/lib/cgra/context-data'
import { useCgra } from '@/lib/cgra/store'
import { Panel, ProgressBar, SectionLabel, SeverityBadge, riskTone } from './primitives'

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="border-b border-border p-4 last:border-b-0">
      <SectionLabel className="mb-2.5">{title}</SectionLabel>
      {children}
    </div>
  )
}

function KV({ k, v, tone }: { k: string; v: React.ReactNode; tone?: string }) {
  return (
    <div className="flex items-center justify-between gap-3 py-0.5 text-sm">
      <span className="text-muted-foreground">{k}</span>
      <span className={cn('font-semibold tabular-nums text-navy', tone)}>{v}</span>
    </div>
  )
}

export function ContextPanel() {
  const { scores, completion, redFlags, reviewStatus, progressFor } = useCgra()
  const reviewLabel = REVIEW_STATUS_OPTIONS.find((o) => o.value === reviewStatus)?.label

  const requiredRemaining = [
    'member',
    'medical-history',
    'current-conditions',
    'medication',
    'vitals',
    'adl',
    'iadl',
    'mobility',
    'cognition',
    'mental',
    'nutrition',
    'sensory',
    'bone',
    'home-safety',
    'emergency-utilization',
    'care-needs',
  ].reduce((acc, id) => acc + progressFor(id).requiredMissing, 0)

  const scoredDomains = scores.domains.filter((d) => d.max > 1)

  return (
    <div className="flex flex-col gap-4">
      <Panel>
        <Block title="Elder summary">
          <p className="text-base font-semibold text-navy">{ELDER.name}</p>
          <p className="text-sm text-muted-foreground">
            Age {ELDER.age} · {ELDER.living}
          </p>
          <div className="mt-2 space-y-0.5">
            <KV k="Primary language" v={ELDER.language} />
            <KV k="Care Manager" v={ELDER.careManager} />
          </div>
        </Block>

        <Block title="Clinical context">
          <KV k="Diagnoses" v={CLINICAL_CONTEXT.diagnoses} />
          <KV k="Daily medicines" v={CLINICAL_CONTEXT.dailyMedicines} />
          <KV k="Previous falls" v={CLINICAL_CONTEXT.previousFalls} tone="text-warning" />
          <KV k="Hospitalizations" v={CLINICAL_CONTEXT.hospitalizations} />
          <KV k="Allergies" v={ELDER.allergies} tone="text-high-risk" />
          <KV k="Current care plan" v={CLINICAL_CONTEXT.carePlan} tone="text-success" />
        </Block>

        <Block title="Assessment progress">
          <div className="flex items-center gap-3">
            <ProgressBar value={completion.percent} />
            <span className="text-sm font-semibold tabular-nums text-navy">{completion.percent}%</span>
          </div>
          <div className="mt-2 space-y-0.5">
            <KV k="Fields completed" v={`${completion.answered} / ${completion.total}`} />
            <KV
              k="Required remaining"
              v={requiredRemaining}
              tone={requiredRemaining > 0 ? 'text-warning' : 'text-success'}
            />
          </div>
        </Block>
      </Panel>

      <Panel>
        <Block title="Clinical risk preview">
          <div className="mb-3 flex items-end justify-between">
            <div>
              <p className="text-3xl font-bold tabular-nums text-navy">{scores.total}</p>
              <p className="text-xs text-muted-foreground">of 100 · prototype</p>
            </div>
            <span
              className={cn(
                'rounded-full border px-2.5 py-1 text-xs font-semibold',
                scores.classification.tone === 'success' && 'border-success/25 bg-success/10 text-success',
                scores.classification.tone === 'warning' && 'border-warning/25 bg-warning/10 text-warning',
                scores.classification.tone === 'high-risk' && 'border-high-risk/25 bg-high-risk/10 text-high-risk',
                scores.classification.tone === 'emergency' && 'border-emergency/25 bg-emergency/10 text-emergency',
              )}
            >
              {scores.classification.label}
            </span>
          </div>
          <ul className="space-y-2">
            {scoredDomains.map((d, i) => {
              const rt = riskTone(d.percent)
              return (
                <li key={d.id}>
                  <div className="mb-1 flex items-center justify-between text-xs">
                    <span className="text-muted-foreground">{d.label}</span>
                    <span className={cn('font-semibold tabular-nums', rt.tone === 'success' ? 'text-success' : rt.tone === 'warning' ? 'text-warning' : 'text-high-risk')}>
                      {d.percent}
                    </span>
                  </div>
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: i * 0.02 }}
                  >
                    <ProgressBar value={d.percent} tone={rt.tone} className="h-1.5" />
                  </motion.div>
                </li>
              )
            })}
          </ul>
        </Block>
      </Panel>

      <Panel>
        <Block title={`Active red flags (${redFlags.length})`}>
          {redFlags.length === 0 ? (
            <p className="text-sm text-muted-foreground">No active red flags detected.</p>
          ) : (
            <ul className="space-y-2">
              {redFlags.map((f) => (
                <li
                  key={f.id}
                  className="flex items-start gap-2 rounded-xl border border-border bg-background/60 p-2.5"
                >
                  <Siren className="mt-0.5 size-3.5 shrink-0 text-high-risk" aria-hidden />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <SeverityBadge severity={f.severity} className="px-1.5 py-0" />
                    </div>
                    <p className="mt-1 text-xs font-medium leading-snug text-navy">{f.trigger}</p>
                    <p className="text-[0.68rem] text-muted-foreground">Owner: {f.owner}</p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Block>

        <Block title="Clinical review">
          <KV k="Reviewer" v={REVIEWER.name} />
          <KV k="Status" v={reviewLabel} tone="text-brand" />
          <p className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
            <TriangleAlert className="size-3" aria-hidden />
            Sign-off required before production use
          </p>
        </Block>
      </Panel>

      <div className="flex items-start gap-2 rounded-xl border border-warning/25 bg-warning/8 p-3 text-xs leading-relaxed text-warning">
        <Info className="mt-0.5 size-3.5 shrink-0" aria-hidden />
        <span>{PROTOTYPE_NOTICE}</span>
      </div>
    </div>
  )
}
