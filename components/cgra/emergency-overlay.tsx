'use client'

import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Heart, MapPin, PhoneCall, ShieldAlert, Wind } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { ELDER } from '@/lib/cgra/context-data'
import { useCgra } from '@/lib/cgra/store'

type Toggle = 'unknown' | 'yes' | 'no'

function TriState({ label, value, onChange, positiveIsGood = true }: {
  label: string
  value: Toggle
  onChange: (value: Toggle) => void
  positiveIsGood?: boolean
}) {
  const options: { value: Toggle; label: string }[] = [
    { value: 'yes', label: 'Yes' },
    { value: 'no', label: 'No' },
    { value: 'unknown', label: 'Unknown' },
  ]
  return (
    <div className="flex items-center justify-between gap-3 rounded-xl border border-white/15 bg-white/5 px-3 py-2">
      <span className="text-sm font-medium text-white/90">{label}</span>
      <div className="flex gap-1">
        {options.map((option) => {
          const selected = value === option.value
          const danger = (positiveIsGood && option.value === 'no') || (!positiveIsGood && option.value === 'yes')
          return (
            <button
              key={option.value}
              type="button"
              onClick={() => onChange(option.value)}
              aria-pressed={selected}
              className={cn(
                'rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors',
                selected
                  ? danger ? 'bg-white text-emergency' : 'bg-white text-navy'
                  : 'bg-white/10 text-white/70 hover:bg-white/20',
              )}
            >
              {option.label}
            </button>
          )
        })}
      </div>
    </div>
  )
}

const inputClass = 'w-full rounded-lg border border-white/15 bg-white/10 px-2.5 py-2 text-xs text-white placeholder:text-white/45 outline-none focus:border-white/40'

export function EmergencyOverlay() {
  const { emergencyOpen, emergencyFlag, recordEmergencyResponse, cancelEmergency } = useCgra()
  const [conscious, setConscious] = useState<Toggle>('unknown')
  const [breathing, setBreathing] = useState<Toggle>('unknown')
  const [serviceCalled, setServiceCalled] = useState<Toggle>('no')
  const [familyNotified, setFamilyNotified] = useState<Toggle>('no')
  const [careManagerNotified, setCareManagerNotified] = useState<Toggle>('no')
  const [clinicianNotified, setClinicianNotified] = useState<Toggle>('no')
  const [contactedNumber, setContactedNumber] = useState('108 / 112')
  const [contactTime, setContactTime] = useState('')
  const [personWhoContacted, setPersonWhoContacted] = useState('Nurse Meera Krishnan')
  const [currentLocation, setCurrentLocation] = useState('Residence, Jubilee Hills, Hyderabad')
  const [responderDetails, setResponderDetails] = useState('')
  const [immediateAction, setImmediateAction] = useState('')
  const [followUpTask, setFollowUpTask] = useState('')
  const [cancellationReason, setCancellationReason] = useState('')
  const [cancellationNote, setCancellationNote] = useState('')

  const canRecord = Boolean(
    emergencyFlag
    && contactTime
    && personWhoContacted.trim()
    && currentLocation.trim()
    && immediateAction.trim()
    && followUpTask.trim(),
  )
  const canCancel = Boolean(emergencyFlag && cancellationReason.trim() && cancellationNote.trim())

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
            <div className="flex items-center gap-3">
              <span className="grid size-11 place-items-center rounded-xl bg-emergency">
                <ShieldAlert className="size-6 text-white" aria-hidden />
              </span>
              <div>
                <p className="text-[0.7rem] font-bold uppercase tracking-[0.16em] text-white/70">Emergency workflow</p>
                <h2 className="text-lg font-bold">Immediate clinical danger</h2>
              </div>
            </div>

            {emergencyFlag ? (
              <p className="mt-3 rounded-xl border border-white/15 bg-white/5 px-3.5 py-2.5 text-sm leading-relaxed text-white/85">
                <span className="font-semibold text-white">{emergencyFlag.trigger}.</span>{' '}
                {emergencyFlag.immediateInstruction}
              </p>
            ) : null}

            <a href="tel:112" className="mt-4 flex items-center justify-center gap-2 rounded-xl bg-white px-4 py-3.5 text-base font-bold text-emergency shadow-lg transition-transform active:translate-y-px">
              <PhoneCall className="size-5" aria-hidden />
              Call 108 / 112
            </a>

            <div className="mt-4 grid gap-2">
              <TriState label="Conscious" value={conscious} onChange={setConscious} />
              <TriState label="Breathing normally" value={breathing} onChange={setBreathing} />
              <TriState label="Emergency service contacted" value={serviceCalled} onChange={setServiceCalled} />
              <TriState label="Family notified" value={familyNotified} onChange={setFamilyNotified} />
              <TriState label="Care Manager notified" value={careManagerNotified} onChange={setCareManagerNotified} />
              <TriState label="Clinician notified" value={clinicianNotified} onChange={setClinicianNotified} />
            </div>

            <div className="mt-4 grid gap-2 sm:grid-cols-2">
              <input className={inputClass} value={contactedNumber} onChange={(event) => setContactedNumber(event.target.value)} placeholder="Contacted number" />
              <input className={inputClass} type="datetime-local" value={contactTime} onChange={(event) => setContactTime(event.target.value)} aria-label="Contact time" />
              <input className={inputClass} value={personWhoContacted} onChange={(event) => setPersonWhoContacted(event.target.value)} placeholder="Person who contacted" />
              <input className={inputClass} value={currentLocation} onChange={(event) => setCurrentLocation(event.target.value)} placeholder="Current location" />
              <input className={inputClass} value={responderDetails} onChange={(event) => setResponderDetails(event.target.value)} placeholder="Responder / handoff details" />
              <input className={inputClass} value={immediateAction} onChange={(event) => setImmediateAction(event.target.value)} placeholder="Immediate action taken" />
              <input className={cn(inputClass, 'sm:col-span-2')} value={followUpTask} onChange={(event) => setFollowUpTask(event.target.value)} placeholder="Required follow-up task" />
            </div>

            <div className="mt-4 grid gap-2 rounded-xl border border-white/15 bg-white/5 p-3.5 text-sm sm:grid-cols-2">
              <InfoLine icon={MapPin} label="Current location" value={currentLocation} />
              <InfoLine icon={Heart} label="Known allergies" value={ELDER.allergies} />
              <InfoLine icon={Wind} label="Current medicines" value="7 daily medications on file" />
              <InfoLine icon={ShieldAlert} label="Elder status" value={`Conscious: ${conscious}; breathing normally: ${breathing}`} />
            </div>

            <div className="mt-4 rounded-xl border border-white/15 bg-white/5 p-3">
              <p className="text-xs font-semibold text-white/80">Authorized false-positive / cancellation</p>
              <div className="mt-2 grid gap-2 sm:grid-cols-2">
                <input className={inputClass} value={cancellationReason} onChange={(event) => setCancellationReason(event.target.value)} placeholder="Cancellation reason" />
                <input className={inputClass} value={cancellationNote} onChange={(event) => setCancellationNote(event.target.value)} placeholder="Supporting clinical note" />
              </div>
              <Button
                variant="ghost"
                disabled={!canCancel}
                onClick={() => {
                  if (!emergencyFlag) return
                  cancelEmergency({
                    flagId: emergencyFlag.id,
                    cancellationReason,
                    authorizedRole: 'reviewer',
                    authorizedUser: 'Dr. Ananya Iyer',
                    supportingNote: cancellationNote,
                    at: new Date().toISOString(),
                    auditEventId: `AUD-EM-CANCEL-${Date.now()}`,
                  })
                }}
                className="mt-2 text-white/80 hover:bg-white/10"
              >
                Record authorized cancellation
              </Button>
            </div>

            <div className="mt-4 flex justify-end">
              <Button
                disabled={!canRecord}
                className="bg-white text-emergency hover:bg-white/90"
                onClick={() => {
                  if (!emergencyFlag) return
                  recordEmergencyResponse({
                    flagId: emergencyFlag.id,
                    emergencyServiceContacted: serviceCalled === 'yes',
                    contactedNumber,
                    contactTime: new Date(contactTime).toISOString(),
                    personWhoContacted,
                    currentLocation,
                    elderStatus: `Conscious: ${conscious}; breathing normally: ${breathing}`,
                    familyNotified: familyNotified === 'yes',
                    careManagerNotified: careManagerNotified === 'yes',
                    clinicianNotified: clinicianNotified === 'yes',
                    responderDetails,
                    immediateAction,
                    followUpTask,
                    recordedBy: 'Nurse Meera Krishnan',
                    recordedAt: new Date().toISOString(),
                  })
                }}
              >
                Log emergency response
              </Button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

function InfoLine({ icon: Icon, label, value }: { icon: typeof MapPin; label: string; value: string }) {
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
