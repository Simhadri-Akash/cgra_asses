'use client'

import {
  Activity,
  Bone,
  Brain,
  ClipboardCheck,
  ClipboardList,
  Eye,
  Footprints,
  HeartHandshake,
  HeartPulse,
  Home,
  Pill,
  Siren,
  Stethoscope,
  User,
  Utensils,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { SECTIONS } from '@/lib/cgra/sections'
import { useCgra } from '@/lib/cgra/store'
import { statusConfig } from './primitives'

const sectionIcons: Record<string, typeof User> = {
  member: User,
  'medical-history': ClipboardList,
  'current-conditions': Stethoscope,
  medication: Pill,
  vitals: HeartPulse,
  adl: Activity,
  iadl: ClipboardCheck,
  mobility: Footprints,
  cognition: Brain,
  mental: HeartHandshake,
  nutrition: Utensils,
  sensory: Eye,
  bone: Bone,
  'home-safety': Home,
  'emergency-utilization': Siren,
  'care-needs': ClipboardCheck,
}

export function SectionNav({ onNavigate }: { onNavigate?: () => void }) {
  const { activeSectionId, setActiveSectionId, view, setView, progressFor } = useCgra()

  return (
    <nav aria-label="Assessment sections" className="flex flex-col gap-1">
      {SECTIONS.map((section) => {
        const p = progressFor(section.id)
        const Icon = sectionIcons[section.id] ?? ClipboardList
        const active = view === 'form' && activeSectionId === section.id
        const status = statusConfig[p.status]
        const StatusIcon = status.Icon
        return (
          <button
            key={section.id}
            type="button"
            onClick={() => {
              setActiveSectionId(section.id)
              setView('form')
              onNavigate?.()
            }}
            aria-current={active ? 'step' : undefined}
            className={cn(
              'group flex items-center gap-2.5 rounded-xl border px-2.5 py-2 text-left transition-colors',
              active
                ? 'border-brand/30 bg-brand-soft'
                : 'border-transparent hover:border-border hover:bg-muted/60',
            )}
          >
            <span
              className={cn(
                'grid size-7 shrink-0 place-items-center rounded-lg text-xs font-semibold tabular-nums',
                active ? 'bg-brand text-primary-foreground' : 'bg-muted text-muted-foreground',
              )}
            >
              {section.number}
            </span>
            <span className="min-w-0 flex-1">
              <span className="flex items-center gap-1.5">
                <Icon className={cn('size-3.5 shrink-0', active ? 'text-brand' : 'text-muted-foreground')} aria-hidden />
                <span className={cn('truncate text-[0.82rem] font-medium', active ? 'text-navy' : 'text-foreground')}>
                  {section.shortTitle}
                </span>
              </span>
              <span className="mt-0.5 flex items-center gap-1.5">
                <StatusIcon className={cn('size-3', status.text)} aria-hidden />
                <span className={cn('text-[0.68rem] font-medium', status.text)}>{status.label}</span>
                {p.hasRedFlag ? (
                  <span className="inline-flex items-center gap-0.5 rounded-full bg-high-risk/10 px-1.5 text-[0.62rem] font-semibold text-high-risk">
                    <span className="size-1 rounded-full bg-high-risk" aria-hidden />
                    Red flag
                  </span>
                ) : null}
              </span>
            </span>
          </button>
        )
      })}

      {/* Section 17 — review & submit */}
      <button
        type="button"
        onClick={() => {
          setView('review')
          onNavigate?.()
        }}
        aria-current={view === 'review' ? 'step' : undefined}
        className={cn(
          'mt-1 flex items-center gap-2.5 rounded-xl border px-2.5 py-2 text-left transition-colors',
          view === 'review'
            ? 'border-brand/30 bg-brand-soft'
            : 'border-dashed border-border hover:bg-muted/60',
        )}
      >
        <span
          className={cn(
            'grid size-7 shrink-0 place-items-center rounded-lg text-xs font-semibold',
            view === 'review' ? 'bg-brand text-primary-foreground' : 'bg-muted text-muted-foreground',
          )}
        >
          17
        </span>
        <span className="min-w-0 flex-1">
          <span className="flex items-center gap-1.5">
            <ClipboardCheck className="size-3.5 text-brand" aria-hidden />
            <span className="truncate text-[0.82rem] font-semibold text-navy">Clinical Review and Submit</span>
          </span>
          <span className="mt-0.5 block text-[0.68rem] text-muted-foreground">Final validation</span>
        </span>
      </button>
    </nav>
  )
}
