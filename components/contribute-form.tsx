'use client'

import { useActionState, useEffect, useRef, useState } from 'react'
import { CheckCircle2 } from 'lucide-react'
import { submitContribution, type SubmitState } from '@/app/actions/submit'
import { CHALLENGE_EVENT } from './challenge-link'

type Kind = 'counter_source' | 'new_issue' | 'resource'

const kinds: { value: Kind; label: string; hint: string }[] = [
  { value: 'counter_source', label: 'Counter-source', hint: 'Evidence that challenges or corrects a story here' },
  { value: 'new_issue', label: 'Suggest an issue', hint: 'A critical issue people should know about' },
  { value: 'resource', label: 'Add a resource', hint: 'An organisation where people can get or give help' },
]

const copy: Record<Kind, { title: string; titlePh: string; url: string; details: string; detailsPh: string }> = {
  counter_source: {
    title: 'Source name',
    titlePh: 'e.g. Reuters Fact Check',
    url: 'Link to the source',
    details: 'What does it show?',
    detailsPh: 'Explain what this source says and how it differs from what we published.',
  },
  new_issue: {
    title: 'Issue',
    titlePh: 'e.g. Rising cost of insulin',
    url: 'Supporting link (optional)',
    details: 'Why does it matter?',
    detailsPh: 'Who is affected, and what could people do about it?',
  },
  resource: {
    title: 'Organisation name',
    titlePh: 'e.g. Local food bank network',
    url: 'Website',
    details: 'What do they offer?',
    detailsPh: 'Which issue and region does it serve, and how can people get help or volunteer?',
  },
}

const initial: SubmitState = { status: 'idle' }

export function ContributeForm({ targets }: { targets: { group: string; items: string[] }[] }) {
  const [state, action, pending] = useActionState(submitContribution, initial)
  const [kind, setKind] = useState<Kind>('counter_source')
  const [target, setTarget] = useState('')
  const formRef = useRef<HTMLFormElement>(null)

  useEffect(() => {
    function onChallenge(e: Event) {
      const detail = (e as CustomEvent<{ target: string }>).detail
      setKind('counter_source')
      setTarget(detail.target)
      requestAnimationFrame(() => formRef.current?.querySelector<HTMLInputElement>('#c-title')?.focus())
    }
    window.addEventListener(CHALLENGE_EVENT, onChallenge)
    return () => window.removeEventListener(CHALLENGE_EVENT, onChallenge)
  }, [])

  useEffect(() => {
    if (state.status === 'success') {
      formRef.current?.reset()
      setTarget('')
    }
  }, [state])

  const c = copy[kind]
  const err = state.fieldErrors ?? {}

  return (
    <form ref={formRef} action={action} noValidate className="flex flex-col gap-6 rounded-2xl border bg-card p-5 md:p-8">
      <fieldset className="flex flex-col gap-3">
        <legend className="mb-3 text-sm font-semibold">What would you like to send?</legend>
        <div className="grid gap-3 sm:grid-cols-3">
          {kinds.map((k) => (
            <label
              key={k.value}
              className="flex cursor-pointer flex-col gap-1 rounded-xl border bg-background p-4 transition-colors has-[:checked]:border-primary has-[:checked]:ring-2 has-[:checked]:ring-primary/30 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-ring"
            >
              <span className="flex items-center gap-2 font-semibold">
                <input
                  type="radio"
                  name="kind"
                  value={k.value}
                  checked={kind === k.value}
                  onChange={() => setKind(k.value)}
                  className="size-4 accent-primary"
                />
                {k.label}
              </span>
              <span className="text-sm leading-relaxed text-muted-foreground">{k.hint}</span>
            </label>
          ))}
        </div>
      </fieldset>

      {kind === 'counter_source' && (
        <Field id="c-target" label="Which story are you challenging?" error={err.target}>
          <select
            id="c-target"
            name="target"
            value={target}
            onChange={(e) => setTarget(e.target.value)}
            aria-invalid={!!err.target}
            aria-describedby={err.target ? 'c-target-error' : undefined}
            className={inputClass}
          >
            <option value="">Choose a briefing or fact check</option>
            {targets.map((g) => (
              <optgroup key={g.group} label={g.group}>
                {g.items.map((t) => (
                  <option key={t} value={t}>
                    {t.replace(/^(Briefing|Fact check): /, '')}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
        </Field>
      )}

      <div className="grid gap-6 md:grid-cols-2">
        <Field id="c-title" label={c.title} error={err.title}>
          <input
            id="c-title"
            name="title"
            required
            maxLength={200}
            placeholder={c.titlePh}
            aria-invalid={!!err.title}
            aria-describedby={err.title ? 'c-title-error' : undefined}
            className={inputClass}
          />
        </Field>
        <Field id="c-url" label={c.url} error={err.url}>
          <input
            id="c-url"
            name="url"
            type="url"
            inputMode="url"
            required={kind !== 'new_issue'}
            placeholder="https://"
            aria-invalid={!!err.url}
            aria-describedby={err.url ? 'c-url-error' : undefined}
            className={inputClass}
          />
        </Field>
      </div>

      <Field id="c-details" label={c.details} error={err.details}>
        <textarea
          id="c-details"
          name="details"
          required
          rows={4}
          maxLength={3000}
          placeholder={c.detailsPh}
          aria-invalid={!!err.details}
          aria-describedby={err.details ? 'c-details-error' : undefined}
          className={`${inputClass} resize-y`}
        />
      </Field>

      <div className="grid gap-6 md:grid-cols-2">
        <Field id="c-name" label="Your name (optional)">
          <input id="c-name" name="submitterName" maxLength={100} autoComplete="name" className={inputClass} />
        </Field>
        <Field id="c-email" label="Email for follow-up (optional, never published)" error={err.submitterEmail}>
          <input
            id="c-email"
            name="submitterEmail"
            type="email"
            autoComplete="email"
            aria-invalid={!!err.submitterEmail}
            aria-describedby={err.submitterEmail ? 'c-email-error' : undefined}
            className={inputClass}
          />
        </Field>
      </div>

      <div aria-hidden="true" className="hidden">
        <label htmlFor="c-website">Website</label>
        <input id="c-website" name="website" tabIndex={-1} autoComplete="off" />
      </div>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm leading-relaxed text-muted-foreground text-pretty">
          Every submission is reviewed against established sources before anything changes on the site.
        </p>
        <button
          type="submit"
          disabled={pending}
          className="shrink-0 rounded-full bg-primary px-6 py-3 font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-60"
        >
          {pending ? 'Sending…' : 'Send for review'}
        </button>
      </div>

      <div aria-live="polite" role="status">
        {state.status === 'success' && (
          <p className="flex items-start gap-2 rounded-xl bg-muted p-4 text-sm leading-relaxed">
            <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
            {state.message}
          </p>
        )}
        {state.status === 'error' && state.message && (
          <p className="rounded-xl border border-destructive p-4 text-sm leading-relaxed text-destructive">{state.message}</p>
        )}
      </div>
    </form>
  )
}

const inputClass =
  'w-full rounded-lg border bg-background px-3 py-2.5 leading-relaxed text-foreground placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-ring aria-[invalid=true]:border-destructive'

function Field({
  id,
  label,
  error,
  children,
}: {
  id: string
  label: string
  error?: string
  children: React.ReactNode
}) {
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="text-sm font-semibold">
        {label}
      </label>
      {children}
      {error && (
        <p id={`${id}-error`} className="text-sm text-destructive">
          {error}
        </p>
      )}
    </div>
  )
}
