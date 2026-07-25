'use client'

import { motion } from 'motion/react'
import {
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
} from 'recharts'
import { ArrowRight, CircleAlert, Gauge, ShieldAlert } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { useCgra } from '@/lib/cgra/store'
import { DOMAIN_META, PROTOTYPE_NOTICE, REVIEWER } from '@/lib/cgra/context-data'
import { Panel, ProgressBar, SeverityBadge, riskTone } from './primitives'

const toneColor = {
  success: 'var(--success)',
  warning: 'var(--warning)',
  'high-risk': 'var(--high-risk)',
  emergency: 'var(--emergency)',
} as const

export function ResultState() {
  const { scores, redFlags, setView, completion, reviewStatus, transitionReview } = useCgra()

  const scored = scores.domains
  const chartData = scored.map((d) => ({
    domain: DOMAIN_META.find((m) => m.id === d.id)?.short ?? d.label,
    value: (d.normalized ?? 0) * 100,
  }))

  const cls = scores.classification

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="flex flex-col gap-5"
    >
      <div>
        <p className="text-sm font-semibold uppercase tracking-[0.12em] text-brand">Prototype result</p>
        <h2 className="mt-1 text-balance text-2xl font-bold text-navy md:text-3xl">
          Risk profile summary
        </h2>
        <p className="mt-2 max-w-2xl text-pretty leading-relaxed text-muted-foreground">
          Submitted for clinical review. The composite score and domain profile below are indicative
          prototype calculations and require consultant validation.
        </p>
      </div>

      <div className="grid gap-4 lg:grid-cols-5">
        {/* Composite score */}
        <Panel className="flex flex-col justify-between p-5 lg:col-span-2">
          <div>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Gauge className="size-4" aria-hidden />
              Composite risk score
            </div>
            <div className="mt-3 flex items-end gap-2">
              <span className="text-5xl font-bold tabular-nums text-navy">{scores.total ?? '—'}</span>
              <span className="mb-1 text-lg text-muted-foreground">/100</span>
            </div>
            <span
              className={cn(
                'mt-3 inline-flex rounded-full border px-3 py-1 text-sm font-semibold',
                cls.tone === 'success' && 'border-success/25 bg-success/10 text-success',
                cls.tone === 'warning' && 'border-warning/25 bg-warning/10 text-warning',
                cls.tone === 'high-risk' && 'border-high-risk/25 bg-high-risk/10 text-high-risk',
                cls.tone === 'emergency' && 'border-emergency/25 bg-emergency/10 text-emergency',
              )}
            >
              {cls.label}
            </span>
          </div>
          <div className="mt-5 space-y-1 border-t border-border pt-4 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Active red flags</span>
              <span className={cn('font-semibold', redFlags.length > 0 ? 'text-high-risk' : 'text-navy')}>
                {redFlags.length}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Awaiting reviewer</span>
              <span className="font-semibold text-navy">{REVIEWER.name}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Data confidence</span>
              <span className="font-semibold text-navy">{completion.confidence}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Review status</span>
              <span className="font-semibold text-navy">{reviewStatus}</span>
            </div>
          </div>
        </Panel>

        {/* Radar */}
        <Panel className="p-4 lg:col-span-3">
          <h3 className="mb-2 text-sm font-semibold text-navy">Domain risk profile</h3>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={chartData} outerRadius="72%">
                <PolarGrid stroke="var(--border)" />
                <PolarAngleAxis
                  dataKey="domain"
                  tick={{ fill: 'var(--muted-foreground)', fontSize: 11 }}
                />
                <PolarRadiusAxis domain={[0, 100]} tick={false} axisLine={false} />
                <Radar
                  name="Risk"
                  dataKey="value"
                  stroke="var(--brand)"
                  fill="var(--brand)"
                  fillOpacity={0.25}
                  strokeWidth={2}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </Panel>
      </div>

      {/* Domain breakdown */}
      <Panel className="p-4">
        <h3 className="mb-3 text-sm font-semibold text-navy">Domain breakdown</h3>
        <ul className="grid gap-x-6 gap-y-3 sm:grid-cols-2">
          {scored.map((d) => {
            const percent = (d.normalized ?? 0) * 100
            const rt = riskTone(percent)
            return (
              <li key={d.id}>
                <div className="mb-1 flex items-center justify-between text-sm">
                  <span className="text-navy">{d.label}</span>
                  <span
                    className="font-semibold tabular-nums"
                    style={{ color: toneColor[rt.tone] }}
                  >
                    {Math.round(percent)} · {rt.label} · {d.obtained}/{d.maxApplicable} raw · {d.weighted.toFixed(1)}/{d.weight}
                  </span>
                </div>
                <ProgressBar value={percent} tone={rt.tone} className="h-1.5" />
              </li>
            )
          })}
        </ul>
      </Panel>

      {/* Red flag recap */}
      {redFlags.length > 0 ? (
        <Panel className="p-4">
          <div className="mb-3 flex items-center gap-2">
            <ShieldAlert className="size-4 text-high-risk" aria-hidden />
            <h3 className="text-sm font-semibold text-navy">Escalations for reviewer</h3>
          </div>
          <ul className="flex flex-col gap-2">
            {redFlags.map((f) => (
              <li
                key={f.id}
                className="flex flex-wrap items-center gap-2 rounded-xl border border-border bg-background/60 p-2.5"
              >
                <SeverityBadge severity={f.severity} />
                <span className="text-sm font-medium text-navy">{f.trigger}</span>
                <span className="ml-auto text-xs text-muted-foreground">{f.responseTarget}</span>
              </li>
            ))}
          </ul>
        </Panel>
      ) : null}

      <div className="flex items-start gap-2 rounded-xl border border-warning/25 bg-warning/8 p-3 text-xs leading-relaxed text-warning">
        <CircleAlert className="mt-0.5 size-3.5 shrink-0" aria-hidden />
        <span>{PROTOTYPE_NOTICE}</span>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
        <Button variant="outline" size="lg" onClick={() => setView('review')}>
          Back to review
        </Button>
        <Button
          size="lg"
          onClick={() => {
            if (reviewStatus === 'awaiting-review') transitionReview('under-review')
            setView('signoff')
          }}
          className="bg-brand hover:bg-brand-hover"
        >
          Proceed to clinical sign-off
          <ArrowRight className="size-4" />
        </Button>
      </div>
    </motion.div>
  )
}
