'use client'

import { motion } from 'motion/react'
import { BellRing, Check, Siren } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { useCgra } from '@/lib/cgra/store'
import { SeverityBadge, severityConfig } from './primitives'
import type { ActiveRedFlag } from '@/lib/cgra/types'

export function RedFlagCard({ flag }: { flag: ActiveRedFlag }) {
  const { acknowledgeFlag, openEmergency } = useCgra()
  const c = severityConfig[flag.severity]
  const isEmergency = flag.severity === 'emergency'

  return (
    <motion.article
      initial={{ opacity: 0, y: 8, scale: 0.99 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
      className={cn('overflow-hidden rounded-2xl border', c.border, c.bg)}
      aria-label={`${c.label} clinical alert`}
    >
      <div className={cn('flex items-start gap-3 border-b p-3.5', c.border)}>
        <span className={cn('mt-0.5 grid size-8 shrink-0 place-items-center rounded-lg', c.bg)}>
          <Siren className={cn('size-4', c.text)} aria-hidden />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <SeverityBadge severity={flag.severity} />
            {flag.acknowledged ? (
              <span className="inline-flex items-center gap-1 text-xs font-medium text-success">
                <Check className="size-3" aria-hidden /> Acknowledged
              </span>
            ) : null}
          </div>
          <h4 className="mt-1.5 text-sm font-semibold text-navy">{flag.trigger}</h4>
          <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">{flag.confirmationRequirement}</p>
        </div>
      </div>

      <dl className="grid gap-x-4 gap-y-2 p-3.5 text-xs sm:grid-cols-2">
        <Row label="Required immediate action" value={flag.immediateInstruction} full />
        <Row label="Escalation owner" value={flag.escalationOwner} />
        <Row label="Response target" value={flag.responseTarget} />
        <Row label="Notification recipients" value={flag.notificationRecipients.join(', ')} full />
      </dl>

      <div className={cn('flex flex-wrap gap-2 border-t p-3', c.border)}>
        <Button
          size="sm"
          variant="outline"
          className="bg-card"
          disabled={flag.acknowledged}
          onClick={() => acknowledgeFlag(flag.id)}
        >
          <Check className="size-3.5" />
          {flag.acknowledged ? 'Acknowledged' : 'Acknowledge'}
        </Button>
        <Button
          size="sm"
          onClick={() => openEmergency(isEmergency ? flag : undefined)}
          className={cn(
            isEmergency
              ? 'bg-emergency text-white hover:bg-emergency/90'
              : 'bg-high-risk text-white hover:bg-high-risk/90',
          )}
        >
          <BellRing className="size-3.5" />
          Escalate now
        </Button>
      </div>
    </motion.article>
  )
}

function Row({ label, value, full }: { label: string; value: string; full?: boolean }) {
  return (
    <div className={cn(full && 'sm:col-span-2')}>
      <dt className="font-semibold uppercase tracking-wide text-[0.62rem] text-muted-foreground">{label}</dt>
      <dd className="mt-0.5 text-navy">{value}</dd>
    </div>
  )
}
