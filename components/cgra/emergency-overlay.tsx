'use client'

import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Heart, MapPin, PhoneCall, ShieldAlert, Wind, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { ELDER } from '@/lib/cgra/context-data'
import { useCgra } from '@/lib/cgra/store'

type Toggle = 'unknown' | 'yes' | 'no'

function TriState({
  label,
  value,
  onChange,
  positiveIsGood = true,
}: {
  label: string
  value: Toggle
  onChange: (v: Toggle) => void
  positiveIsGood?: boolean
}) {
  const opts: { v: Toggle; l: string }[] = [
    { v: 'yes', l: 'Yes' },
    { v: 'no', l: 'No' },
    { v: 'unknown', l: 'Unknown' },
  ]
  return (
    <div className="flex items-center justify-between gap-3 rounded-xl border border-white/15 bg-white/5 px-3 py-2">
      <span className="text-sm font-medium text-white/90">{label}</span>
      <div className="flex gap-1">
        {opts.map((o) => {
          const selected = value === o.v
          const danger = (positiveIsGood && o.v === 'no') || (!positiveIsGood && o.v === 'yes')
          return (
            <button
              key={o.v}
              type="button"
              onClick={() => onChange(o.v)}
              aria-pressed={selected}
              className={cn(
                'rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors',
                selected
                  ? danger
                    ? 'bg-white text-emergency'
                    : 'bg-white text-navy'
                  : 'bg-white/10 text-white/70 hover:bg-white/20',
              )}
            >
              {o.l}
            </button>
          )
        })}
      </div>
    </div>
  )
}

export function EmergencyOverlay() {
  const { emergencyOpen, emergencyFlag, closeEmergency } = useCgra()
  const [conscious, setConscious] = useState<Toggle>('unknown')
  const [breathing, setBreathing] = useState<Toggle>('unknown')
  const [serviceCalled, setServiceCalled] = useState<Toggle>('no')
  const [contactNotified, setContactNotified] = useState<Toggle>('no')

  return (
    <AnimatePresence>
      {emergencyOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15 }}
          className="fixed inset-0 z-[100] flex items-start justify-center overflow-y-auto bg-emergency/95 p-4 backdrop-blur-sm sm:items-center"
          role="alertdialog"
          aria-modal="true"
          aria-label="Emergency workflow"
        >
          <motion.div
            initial={{ y: 12 }}
            animate={{ y: 0 }}
            transition={{ duration: 0.18 }}
            className="w-full max-w-2xl rounded-2xl bg-navy p-5 text-navy-foreground shadow-2xl"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="grid size-11 place-items-center rounded-xl bg-emergency">
                  <ShieldAlert className="size-6 text-white" aria-hidden />
                </span>
                <div>
                  <p className="text-[0.7rem] font-bold uppercase tracking-[0.16em] text-white/70">
                    Emergency workflow
                  </p>
                  <h2 className="text-lg font-bold">Immediate clinical danger</h2>
                </div>
              </div>
              <Button
                variant="ghost"
                size="icon-sm"
                onClick={closeEmergency}
                aria-label="Dismiss emergency workflow"
                className="text-white/70 hover:bg-white/10"
              >
                <X className="size-4" />
              </Button>
            </div>

            {emergencyFlag ? (
              <p className="mt-3 rounded-xl border border-white/15 bg-white/5 px-3.5 py-2.5 text-sm leading-relaxed text-white/85">
                <span className="font-semibold text-white">{emergencyFlag.trigger}.</span> {emergencyFlag.action}
              </p>
            ) : null}

            {/* Primary action first — no decorative delay */}
            <a
              href="tel:112"
              className="mt-4 flex items-center justify-center gap-2 rounded-xl bg-white px-4 py-3.5 text-base font-bold text-emergency shadow-lg transition-transform active:translate-y-px"
            >
              <PhoneCall className="size-5" aria-hidden />
              Call 108 / 112
            </a>

            <div className="mt-4 grid gap-2">
              <TriState label="Conscious" value={conscious} onChange={setConscious} />
              <TriState label="Breathing normally" value={breathing} onChange={setBreathing} positiveIsGood />
              <TriState
                label="Emergency service contacted"
                value={serviceCalled}
                onChange={setServiceCalled}
              />
              <TriState
                label="Emergency contact notified"
                value={contactNotified}
                onChange={setContactNotified}
              />
            </div>

            <div className="mt-4 grid gap-2 rounded-xl border border-white/15 bg-white/5 p-3.5 text-sm sm:grid-cols-2">
              <InfoLine icon={MapPin} label="Current location" value="Residence, Jubilee Hills, Hyderabad" />
              <InfoLine icon={Heart} label="Known allergies" value={ELDER.allergies} />
              <InfoLine icon={Wind} label="Current medicines" value="7 daily medications on file" />
              <InfoLine icon={ShieldAlert} label="Known diagnoses" value="Hypertension, Diabetes (+2)" />
            </div>

            <div className="mt-4 flex flex-wrap justify-end gap-2">
              <Button
                variant="ghost"
                onClick={closeEmergency}
                className="text-white/80 hover:bg-white/10"
              >
                Return to assessment
              </Button>
              <Button className="bg-white text-emergency hover:bg-white/90">
                Log emergency response
              </Button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

function InfoLine({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof MapPin
  label: string
  value: string
}) {
  return (
    <div className="flex items-start gap-2">
      <Icon className="mt-0.5 size-3.5 shrink-0 text-white/60" aria-hidden />
      <div>
        <p className="text-[0.62rem] font-semibold uppercase tracking-wide text-white/50">{label}</p>
        <p className="text-white/90">{value}</p>
      </div>
    </div>
  )
}
