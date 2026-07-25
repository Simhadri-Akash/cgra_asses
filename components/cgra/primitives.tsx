'use client'

import { cn } from '@/lib/utils'
import { Check, CircleAlert, CircleDot, Minus, TriangleAlert } from 'lucide-react'
import type { FlagSeverity, SectionStatus } from '@/lib/cgra/types'

/* ---------------- time helper ---------------- */

export function timeAgo(ts: number | null): string {
  if (!ts) return 'not yet'
  const diff = Math.max(0, Math.floor((Date.now() - ts) / 1000))
  if (diff < 5) return 'just now'
  if (diff < 60) return `${diff} seconds ago`
  const min = Math.floor(diff / 60)
  if (min < 60) return `${min} minute${min > 1 ? 's' : ''} ago`
  const hr = Math.floor(min / 60)
  return `${hr} hour${hr > 1 ? 's' : ''} ago`
}

/* ---------------- Panel / Card ---------------- */

export function Panel({
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        'rounded-2xl border border-border bg-card shadow-[0_1px_2px_rgba(18,32,86,0.04),0_8px_24px_-12px_rgba(18,32,86,0.10)]',
        className,
      )}
      {...props}
    >
      {children}
    </div>
  )
}

export function SectionLabel({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <p className={cn('text-[0.7rem] font-semibold uppercase tracking-[0.12em] text-muted-foreground', className)}>
      {children}
    </p>
  )
}

/* ---------------- Severity styling ---------------- */

export const severityConfig: Record<
  FlagSeverity,
  { label: string; text: string; bg: string; border: string; dot: string }
> = {
  emergency: {
    label: 'Emergency',
    text: 'text-emergency',
    bg: 'bg-emergency/8',
    border: 'border-emergency/30',
    dot: 'bg-emergency',
  },
  urgent: {
    label: 'Urgent',
    text: 'text-high-risk',
    bg: 'bg-high-risk/8',
    border: 'border-high-risk/30',
    dot: 'bg-high-risk',
  },
  priority: {
    label: 'Priority',
    text: 'text-warning',
    bg: 'bg-warning/8',
    border: 'border-warning/30',
    dot: 'bg-warning',
  },
  routine: {
    label: 'Routine',
    text: 'text-teal',
    bg: 'bg-teal/8',
    border: 'border-teal/25',
    dot: 'bg-teal',
  },
}

export function SeverityBadge({ severity, className }: { severity: FlagSeverity; className?: string }) {
  const c = severityConfig[severity]
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold',
        c.bg,
        c.border,
        c.text,
        className,
      )}
    >
      <span className={cn('size-1.5 rounded-full', c.dot)} aria-hidden />
      {c.label}
    </span>
  )
}

/* ---------------- Section status ---------------- */

export const statusConfig: Record<
  SectionStatus,
  { label: string; text: string; bg: string; border: string; Icon: typeof Check }
> = {
  'not-started': {
    label: 'Not started',
    text: 'text-muted-foreground',
    bg: 'bg-muted',
    border: 'border-border',
    Icon: Minus,
  },
  'in-progress': {
    label: 'In progress',
    text: 'text-brand',
    bg: 'bg-brand-soft',
    border: 'border-brand/25',
    Icon: CircleDot,
  },
  completed: {
    label: 'Completed',
    text: 'text-success',
    bg: 'bg-success/10',
    border: 'border-success/25',
    Icon: Check,
  },
  'needs-attention': {
    label: 'Needs attention',
    text: 'text-high-risk',
    bg: 'bg-high-risk/8',
    border: 'border-high-risk/25',
    Icon: CircleAlert,
  },
  clarification: {
    label: 'Clarification required',
    text: 'text-warning',
    bg: 'bg-warning/8',
    border: 'border-warning/25',
    Icon: TriangleAlert,
  },
}

export function StatusBadge({ status, className }: { status: SectionStatus; className?: string }) {
  const c = statusConfig[status]
  const Icon = c.Icon
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[0.7rem] font-semibold',
        c.bg,
        c.border,
        c.text,
        className,
      )}
    >
      <Icon className="size-3" aria-hidden />
      {c.label}
    </span>
  )
}

/* ---------------- Progress bar ---------------- */

export function ProgressBar({
  value,
  className,
  tone = 'brand',
}: {
  value: number
  className?: string
  tone?: 'brand' | 'success' | 'warning' | 'high-risk'
}) {
  const toneClass =
    tone === 'success'
      ? 'bg-success'
      : tone === 'warning'
        ? 'bg-warning'
        : tone === 'high-risk'
          ? 'bg-high-risk'
          : 'bg-[linear-gradient(90deg,#122056_0%,#5B65DC_100%)]'
  return (
    <div
      className={cn('h-2 w-full overflow-hidden rounded-full bg-muted', className)}
      role="progressbar"
      aria-valuenow={Math.round(value)}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div
        className={cn('h-full rounded-full transition-[width] duration-500 ease-out', toneClass)}
        style={{ width: `${Math.min(100, Math.max(0, value))}%` }}
      />
    </div>
  )
}

/* ---------------- Stat ---------------- */

export function Stat({
  label,
  value,
  hint,
  className,
}: {
  label: string
  value: React.ReactNode
  hint?: string
  className?: string
}) {
  return (
    <div className={cn('rounded-xl border border-border bg-background/60 px-3 py-2.5', className)}>
      <p className="text-[0.7rem] font-medium uppercase tracking-wide text-muted-foreground">{label}</p>
      <p className="mt-0.5 text-lg font-semibold text-navy tabular-nums">{value}</p>
      {hint ? <p className="text-xs text-muted-foreground">{hint}</p> : null}
    </div>
  )
}

/* ---------------- risk tone helpers ---------------- */

export function riskTone(percent: number): { tone: 'success' | 'warning' | 'high-risk'; label: string } {
  if (percent <= 25) return { tone: 'success', label: 'Low' }
  if (percent <= 50) return { tone: 'warning', label: 'Moderate' }
  return { tone: 'high-risk', label: 'High' }
}
