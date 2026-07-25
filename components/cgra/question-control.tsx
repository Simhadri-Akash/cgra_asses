'use client'

import { AlertTriangle, Check, Info } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useCgra } from '@/lib/cgra/store'
import type { Answers, Question } from '@/lib/cgra/types'
import { isAnswered } from '@/lib/cgra/scoring'

function toneForOptionRisk(risk?: number): string {
  if (risk === undefined) return ''
  if (risk >= 3) return 'data-[selected=true]:border-high-risk/40 data-[selected=true]:bg-high-risk/8 data-[selected=true]:text-high-risk'
  if (risk >= 1) return 'data-[selected=true]:border-warning/40 data-[selected=true]:bg-warning/8 data-[selected=true]:text-warning'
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
  const value = answers[q.id]
  const missingRequired = q.required && !isAnswered(value)

  /* measurement out-of-range preview */
  let measurementFlag: 'low' | 'high' | null = null
  if (q.type === 'measurement' && typeof value === 'number' && q.normalRange) {
    if (q.normalRange.low !== undefined && value < q.normalRange.low) measurementFlag = 'low'
    else if (q.normalRange.high !== undefined && value > q.normalRange.high) measurementFlag = 'high'
  }

  const setString = (v: string) => setAnswer(q.id, v)
  const setNumber = (raw: string) => {
    if (raw === '') return setAnswer(q.id, undefined)
    const n = Number(raw)
    setAnswer(q.id, Number.isNaN(n) ? undefined : n)
  }
  const toggleMulti = (optValue: string) => {
    const cur = Array.isArray(value) ? value : []
    const next = cur.includes(optValue) ? cur.filter((v) => v !== optValue) : [...cur, optValue]
    setAnswer(q.id, next as Answers[string])
  }

  return (
    <fieldset className="min-w-0">
      <div className="flex items-start justify-between gap-3">
        <legend className="text-sm font-semibold text-navy">
          {q.label}
          {q.required ? <span className="ml-1 text-high-risk">*</span> : null}
        </legend>
        {isAnswered(value) && !measurementFlag ? (
          <span className="mt-0.5 inline-flex items-center gap-1 text-[0.68rem] font-medium text-success">
            <Check className="size-3" aria-hidden />
            Answered
          </span>
        ) : null}
      </div>
      {q.helper ? <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">{q.helper}</p> : null}

      <div className="mt-2.5">
        {/* radio / grid options */}
        {q.type === 'radio' && q.options ? (
          <div className="grid gap-2 sm:grid-cols-2">
            {q.options.map((o) => (
              <button
                key={o.value}
                type="button"
                data-selected={value === o.value}
                onClick={() => setString(o.value)}
                className={cn(baseOptionClass(), toneForOptionRisk(o.risk), 'text-left')}
              >
                {o.label}
                {o.description ? (
                  <span className="mt-0.5 block text-xs font-normal text-muted-foreground">{o.description}</span>
                ) : null}
              </button>
            ))}
          </div>
        ) : null}

        {/* segmented / yesno */}
        {(q.type === 'segmented' || q.type === 'yesno') && q.options ? (
          <div className="flex flex-wrap gap-2">
            {q.options.map((o) => (
              <button
                key={o.value}
                type="button"
                data-selected={value === o.value}
                onClick={() => setString(o.value)}
                className={cn(baseOptionClass(), toneForOptionRisk(o.risk), 'flex-1 min-w-[7rem] text-center')}
              >
                {o.label}
              </button>
            ))}
          </div>
        ) : null}

        {/* multiselect */}
        {q.type === 'multiselect' && q.options ? (
          <div className="flex flex-wrap gap-2">
            {q.options.map((o) => {
              const selected = Array.isArray(value) && value.includes(o.value)
              return (
                <button
                  key={o.value}
                  type="button"
                  aria-pressed={selected}
                  data-selected={selected}
                  onClick={() => toggleMulti(o.value)}
                  className={cn(baseOptionClass(), toneForOptionRisk(o.risk), 'inline-flex items-center gap-1.5')}
                >
                  <span
                    className={cn(
                      'grid size-4 place-items-center rounded border transition-colors',
                      selected ? 'border-current bg-current/10' : 'border-border',
                    )}
                    aria-hidden
                  >
                    {selected ? <Check className="size-3" /> : null}
                  </span>
                  {o.label}
                </button>
              )
            })}
          </div>
        ) : null}

        {/* select */}
        {q.type === 'select' && q.options ? (
          <select
            value={typeof value === 'string' ? value : ''}
            onChange={(e) => setString(e.target.value)}
            className={fieldClass(missingRequired)}
          >
            <option value="" disabled>
              Select…
            </option>
            {q.options.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        ) : null}

        {/* number / measurement */}
        {(q.type === 'number' || q.type === 'measurement') ? (
          <div>
            <div className="flex items-stretch gap-2">
              <input
                type="number"
                inputMode="decimal"
                value={typeof value === 'number' ? value : ''}
                min={q.min}
                max={q.max}
                step={q.step ?? (q.type === 'measurement' ? 0.1 : 1)}
                placeholder={q.placeholder ?? '—'}
                onChange={(e) => setNumber(e.target.value)}
                className={cn(fieldClass(missingRequired || !!measurementFlag), 'max-w-[10rem] tabular-nums')}
                aria-describedby={q.normalRange ? `${q.id}-range` : undefined}
              />
              {q.unit ? (
                <span className="inline-flex items-center rounded-xl border border-border bg-muted px-3 text-xs font-medium text-muted-foreground">
                  {q.unit}
                </span>
              ) : null}
            </div>
            {q.normalRange ? (
              <p
                id={`${q.id}-range`}
                className={cn(
                  'mt-1.5 inline-flex items-center gap-1 text-xs',
                  measurementFlag ? 'text-high-risk' : 'text-muted-foreground',
                )}
              >
                {measurementFlag ? (
                  <AlertTriangle className="size-3" aria-hidden />
                ) : (
                  <Info className="size-3" aria-hidden />
                )}
                Reference {q.normalRange.label}
                {measurementFlag ? ` · ${measurementFlag === 'low' ? 'below' : 'above'} range (prototype review)` : ''}
              </p>
            ) : null}
          </div>
        ) : null}

        {/* text */}
        {q.type === 'text' ? (
          <input
            type="text"
            value={typeof value === 'string' ? value : ''}
            placeholder={q.placeholder}
            onChange={(e) => setString(e.target.value)}
            className={fieldClass(missingRequired)}
          />
        ) : null}

        {/* date / time */}
        {(q.type === 'date' || q.type === 'time') ? (
          <input
            type={q.type}
            value={typeof value === 'string' ? value : ''}
            onChange={(e) => setString(e.target.value)}
            className={cn(fieldClass(missingRequired), 'max-w-[14rem]')}
          />
        ) : null}

        {/* textarea */}
        {q.type === 'textarea' ? (
          <textarea
            rows={3}
            value={typeof value === 'string' ? value : ''}
            placeholder={q.placeholder}
            onChange={(e) => setString(e.target.value)}
            className={cn(fieldClass(missingRequired), 'resize-y leading-relaxed')}
          />
        ) : null}
      </div>

      {missingRequired ? (
        <p className="mt-1.5 flex items-center gap-1 text-xs font-medium text-high-risk">
          <AlertTriangle className="size-3" aria-hidden />
          This field is required before submission.
        </p>
      ) : null}
    </fieldset>
  )
}
