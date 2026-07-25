'use client'

import { AlertTriangle, Check, Info } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useCgra } from '@/lib/cgra/store'
import type { AnswerStatus, CgraAnswer, InformationSource, Question } from '@/lib/cgra/types'
import { isAnswered } from '@/lib/cgra/scoring'

const STATUS_LABELS: Record<AnswerStatus, string> = {
  answered: 'Answered',
  unknown: 'Unknown',
  declined: 'Declined',
  not_assessed: 'Not assessed',
  unable_to_assess: 'Unable to assess',
  not_applicable: 'Not applicable',
}
const SOURCES: InformationSource[] = [
  'Elder interview',
  'Family interview',
  'Caregiver interview',
  'Clinical observation',
  'Medical records',
  'Measurement',
  'Mixed sources',
]

function toneForPoints(points?: number): string {
  if (points === undefined) return ''
  if (points >= 3) return 'data-[selected=true]:border-high-risk/40 data-[selected=true]:bg-high-risk/8 data-[selected=true]:text-high-risk'
  if (points >= 1) return 'data-[selected=true]:border-warning/40 data-[selected=true]:bg-warning/8 data-[selected=true]:text-warning'
  return 'data-[selected=true]:border-success/40 data-[selected=true]:bg-success/10 data-[selected=true]:text-success'
}

function baseOptionClass() {
  return cn(
    'rounded-xl border border-border bg-background px-3 py-2 text-sm font-medium text-foreground transition-colors',
    'hover:border-brand/40 hover:bg-brand-soft/50',
    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-background',
    'data-[selected=true]:border-brand data-[selected=true]:bg-brand-soft data-[selected=true]:text-navy',
  )
}

function fieldClass(invalid?: boolean) {
  return cn(
    'w-full rounded-xl border bg-background px-3 py-2 text-sm text-navy outline-none transition-colors',
    'placeholder:text-muted-foreground/70 focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/40',
    invalid ? 'border-high-risk/50' : 'border-border',
  )
}

export function QuestionControl({ q }: { q: Question }) {
  const { answers, setAnswer } = useCgra()
  const answer = answers[q.id]
  const status = answer?.status ?? 'not_assessed'
  const missingRequired = q.required && !isAnswered(answer)
  const enteredValue = answer?.enteredValue
  const selectedOptionId = answer?.selectedOptionId

  let measurementFlag: 'low' | 'high' | null = null
  if (q.type === 'measurement' && typeof enteredValue === 'number' && q.normalRange) {
    if (q.normalRange.low !== undefined && enteredValue < q.normalRange.low) measurementFlag = 'low'
    else if (q.normalRange.high !== undefined && enteredValue > q.normalRange.high) measurementFlag = 'high'
  }

  const update = (patch: Partial<CgraAnswer>) => {
    setAnswer(q.id, {
      questionId: q.id,
      status: 'answered',
      informationSource: q.type === 'measurement' ? 'Measurement' : 'Elder interview',
      recordedAt: new Date().toISOString(),
      ...answer,
      ...patch,
    })
  }

  const setStatus = (nextStatus: AnswerStatus) => {
    if (nextStatus === 'answered') {
      update({ status: 'answered' })
      return
    }
    setAnswer(q.id, {
      questionId: q.id,
      status: nextStatus,
      notes: answer?.notes,
      informationSource: answer?.informationSource,
      recordedAt: new Date().toISOString(),
    })
  }

  const setNumber = (raw: string) => {
    if (raw === '') {
      setAnswer(q.id, undefined)
      return
    }
    const numeric = Number(raw)
    if (!Number.isNaN(numeric)) update({ enteredValue: numeric, unit: q.unit })
  }

  const toggleMulti = (optionId: string) => {
    const current = answer?.selectedOptionIds ?? []
    const selectedOptionIds = current.includes(optionId)
      ? current.filter((id) => id !== optionId)
      : [...current, optionId]
    update({ selectedOptionIds })
  }

  const choiceTypes = ['scored-choice', 'radio', 'segmented', 'yesno']

  return (
    <fieldset className="min-w-0">
      <div className="flex items-start justify-between gap-3">
        <legend className="text-sm font-semibold text-navy">
          {q.label}
          {q.required ? <span className="ml-1 text-high-risk">*</span> : null}
        </legend>
        {isAnswered(answer) && !measurementFlag ? (
          <span className="mt-0.5 inline-flex items-center gap-1 text-[0.68rem] font-medium text-success">
            <Check className="size-3" aria-hidden />
            Answered
          </span>
        ) : null}
      </div>
      {q.helper ? <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">{q.helper}</p> : null}

      <div className="mt-2.5">
        {choiceTypes.includes(q.type) && q.options ? (
          <div className={q.type === 'radio' || q.type === 'scored-choice' ? 'grid gap-2 sm:grid-cols-2' : 'flex flex-wrap gap-2'}>
            {q.options.map((item) => (
              <button
                key={item.id}
                type="button"
                data-selected={selectedOptionId === item.id}
                onClick={() => update({ status: 'answered', selectedOptionId: item.id })}
                className={cn(
                  baseOptionClass(),
                  toneForPoints(item.points),
                  q.type === 'radio' || q.type === 'scored-choice' ? 'text-left' : 'min-w-[7rem] flex-1 text-center',
                )}
              >
                {item.label}
                {item.description ? <span className="mt-0.5 block text-xs font-normal text-muted-foreground">{item.description}</span> : null}
              </button>
            ))}
          </div>
        ) : null}

        {q.type === 'multiselect' && q.options ? (
          <div className="flex flex-wrap gap-2">
            {q.options.map((item) => {
              const selected = answer?.selectedOptionIds?.includes(item.id) ?? false
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={selected}
                  data-selected={selected}
                  onClick={() => toggleMulti(item.id)}
                  className={cn(baseOptionClass(), toneForPoints(item.points), 'inline-flex items-center gap-1.5')}
                >
                  <span className={cn('grid size-4 place-items-center rounded border', selected ? 'border-current bg-current/10' : 'border-border')}>
                    {selected ? <Check className="size-3" /> : null}
                  </span>
                  {item.label}
                </button>
              )
            })}
          </div>
        ) : null}

        {q.type === 'select' && q.options ? (
          <select
            value={selectedOptionId ?? ''}
            onChange={(event) => update({ selectedOptionId: event.target.value })}
            className={fieldClass(missingRequired)}
          >
            <option value="" disabled>Select…</option>
            {q.options.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}
          </select>
        ) : null}

        {(q.type === 'number' || q.type === 'measurement') ? (
          <div>
            <div className="flex items-stretch gap-2">
              <input
                type="number"
                inputMode="decimal"
                value={typeof enteredValue === 'number' ? enteredValue : ''}
                min={q.min}
                max={q.max}
                step={q.step ?? (q.type === 'measurement' ? 0.1 : 1)}
                placeholder={q.placeholder ?? '—'}
                onChange={(event) => setNumber(event.target.value)}
                className={cn(fieldClass(missingRequired || !!measurementFlag), 'max-w-[10rem] tabular-nums')}
                aria-describedby={q.normalRange ? `${q.id}-range` : undefined}
              />
              {q.unit ? <span className="inline-flex items-center rounded-xl border border-border bg-muted px-3 text-xs font-medium text-muted-foreground">{q.unit}</span> : null}
            </div>
            {q.normalRange ? (
              <p id={`${q.id}-range`} className={cn('mt-1.5 inline-flex items-center gap-1 text-xs', measurementFlag ? 'text-high-risk' : 'text-muted-foreground')}>
                {measurementFlag ? <AlertTriangle className="size-3" aria-hidden /> : <Info className="size-3" aria-hidden />}
                Reference {q.normalRange.label}
                {measurementFlag ? ` · ${measurementFlag === 'low' ? 'below' : 'above'} approved threshold` : ''}
              </p>
            ) : null}
          </div>
        ) : null}

        {q.type === 'text' ? (
          <input type="text" value={typeof enteredValue === 'string' ? enteredValue : ''} placeholder={q.placeholder} onChange={(event) => update({ enteredValue: event.target.value })} className={fieldClass(missingRequired)} />
        ) : null}
        {(q.type === 'date' || q.type === 'time') ? (
          <input type={q.type} value={typeof enteredValue === 'string' ? enteredValue : ''} onChange={(event) => update({ enteredValue: event.target.value })} className={cn(fieldClass(missingRequired), 'max-w-[14rem]')} />
        ) : null}
        {q.type === 'textarea' ? (
          <textarea rows={3} value={typeof enteredValue === 'string' ? enteredValue : ''} placeholder={q.placeholder} onChange={(event) => update({ enteredValue: event.target.value })} className={cn(fieldClass(missingRequired), 'resize-y leading-relaxed')} />
        ) : null}
      </div>

      <div className="mt-2 flex flex-wrap gap-2">
        <label className="text-[0.68rem] text-muted-foreground">
          <span className="sr-only">Response status</span>
          <select value={status} onChange={(event) => setStatus(event.target.value as AnswerStatus)} className="rounded-lg border border-border bg-background px-2 py-1">
            {q.allowedStatuses.map((item) => <option key={item} value={item}>{STATUS_LABELS[item]}</option>)}
          </select>
        </label>
        {answer ? (
          <label className="text-[0.68rem] text-muted-foreground">
            <span className="sr-only">Information source</span>
            <select value={answer.informationSource ?? ''} onChange={(event) => update({ informationSource: event.target.value as InformationSource })} className="rounded-lg border border-border bg-background px-2 py-1">
              <option value="">Source…</option>
              {SOURCES.map((source) => <option key={source} value={source}>{source}</option>)}
            </select>
          </label>
        ) : null}
      </div>

      {missingRequired ? (
        <p className="mt-1.5 flex items-center gap-1 text-xs font-medium text-high-risk">
          <AlertTriangle className="size-3" aria-hidden />
          This response is required before submission.
        </p>
      ) : null}
    </fieldset>
  )
}
