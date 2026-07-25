'use client'

import { useEffect, useState } from 'react'
import {
  Clock,
  FileClock,
  LogOut,
  MoreHorizontal,
  PanelLeft,
  RotateCcw,
  Save,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { ASSESSMENT_META, CONDUCTED_BY, ELDER, REVIEWER } from '@/lib/cgra/context-data'
import { useCgra } from '@/lib/cgra/store'
import { ProgressBar, timeAgo } from './primitives'

export function PageHeader({ onOpenNav }: { onOpenNav?: () => void }) {
  const { completion, lastSaved, saving, resetDraft, reviewStatus } = useCgra()
  const [, force] = useState(0)
  const [moreOpen, setMoreOpen] = useState(false)

  // refresh "time ago" label
  useEffect(() => {
    const t = setInterval(() => force((n) => n + 1), 5000)
    return () => clearInterval(t)
  }, [])

  return (
    <header className="relative overflow-hidden rounded-2xl border border-border bg-navy text-navy-foreground shadow-[0_10px_30px_-12px_rgba(18,32,86,0.5)]">
      <div
        className="pointer-events-none absolute inset-0 opacity-90"
        style={{ background: 'linear-gradient(135deg,#122056 0%,#1c2f78 46%,#5B65DC 140%)' }}
        aria-hidden
      />
      <div className="relative flex flex-col gap-4 p-4 sm:p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            {onOpenNav ? (
              <Button
                variant="ghost"
                size="icon-sm"
                onClick={onOpenNav}
                className="mt-0.5 text-navy-foreground hover:bg-white/10 lg:hidden"
                aria-label="Open section navigation"
              >
                <PanelLeft className="size-4" />
              </Button>
            ) : null}
            <div>
              <div className="flex items-center gap-2">
                <span className="rounded-md bg-white/12 px-2 py-0.5 text-[0.7rem] font-semibold tracking-wide text-white/90">
                  {ASSESSMENT_META.version}
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-md bg-white/12 px-2 py-0.5 text-[0.7rem] font-medium text-white/90">
                  {reviewStatus.replaceAll('-', ' ')} · {completion.percent}% complete
                </span>
              </div>
              <h1 className="mt-2 text-balance text-xl font-bold leading-tight sm:text-2xl">
                {ASSESSMENT_META.name}
              </h1>
              <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-sm text-white/70">
                <span className="font-medium text-white/90">{ELDER.name}</span>
                <span aria-hidden>·</span>
                <span>Member {ELDER.memberId}</span>
                <span aria-hidden>·</span>
                <span>26 Jul 2026</span>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="secondary"
              size="sm"
              className="border border-white/15 bg-white/12 text-white hover:bg-white/20"
            >
              <Save className="size-3.5" />
              Save Draft
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="hidden text-white/90 hover:bg-white/10 sm:inline-flex"
            >
              <FileClock className="size-3.5" />
              View Previous CGRA
            </Button>
            <div className="relative">
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label="More actions"
                aria-expanded={moreOpen}
                onClick={() => setMoreOpen((v) => !v)}
                className="text-white/90 hover:bg-white/10"
              >
                <MoreHorizontal className="size-4" />
              </Button>
              {moreOpen && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setMoreOpen(false)} aria-hidden />
                  <div className="absolute right-0 top-9 z-50 w-52 rounded-xl border border-border bg-popover p-1.5 text-popover-foreground shadow-lg">
                    <MenuItem icon={Clock}>Resume Later</MenuItem>
                    <MenuItem icon={FileClock}>View Previous CGRA</MenuItem>
                    <MenuItem
                      icon={RotateCcw}
                      onClick={() => {
                        resetDraft()
                        setMoreOpen(false)
                      }}
                    >
                      Reset demo draft
                    </MenuItem>
                    <MenuItem icon={LogOut} tone="danger">
                      Exit Assessment
                    </MenuItem>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>

        {/* meta strip */}
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 rounded-xl bg-white/8 px-3.5 py-2.5 text-xs text-white/75">
          <span className="inline-flex items-center gap-1.5">
            <Clock className="size-3.5" aria-hidden />
            Est. {ASSESSMENT_META.estimatedDuration}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span
              className={cn('size-1.5 rounded-full', saving ? 'bg-warning' : 'bg-teal')}
              aria-hidden
            />
            {saving ? 'Saving…' : `Last saved ${timeAgo(lastSaved)}`}
          </span>
          <span className="hidden sm:inline">Clinical review required after submission</span>
          <span className="ml-auto hidden items-center gap-2 md:flex">
            <span className="text-white/60">Conducted by {CONDUCTED_BY.name.replace('Nurse ', '')}</span>
            <span aria-hidden className="text-white/30">|</span>
            <span className="text-white/60">Reviewer {REVIEWER.name}</span>
          </span>
        </div>

        <div className="flex items-center gap-3">
          <ProgressBar value={completion.percent} className="h-1.5 bg-white/15" />
          <span className="text-xs font-semibold tabular-nums text-white/90">{completion.percent}%</span>
        </div>
      </div>
    </header>
  )
}

function MenuItem({
  icon: Icon,
  children,
  onClick,
  tone,
}: {
  icon: typeof Clock
  children: React.ReactNode
  onClick?: () => void
  tone?: 'danger'
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-sm font-medium transition-colors hover:bg-muted',
        tone === 'danger' ? 'text-high-risk hover:bg-high-risk/8' : 'text-foreground',
      )}
    >
      <Icon className="size-3.5" aria-hidden />
      {children}
    </button>
  )
}
