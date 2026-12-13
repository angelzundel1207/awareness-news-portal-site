'use client'

import { useFormStatus } from 'react-dom'
import { MapPin } from 'lucide-react'
import { setCountry } from '@/app/actions/location'

function SaveButton() {
  const { pending } = useFormStatus()
  return (
    <button
      type="submit"
      disabled={pending}
      className="rounded-full bg-foreground px-4 py-2 text-sm font-semibold text-background transition-opacity hover:opacity-90 disabled:opacity-60"
    >
      {pending ? 'Updating…' : 'Update'}
    </button>
  )
}

export function LocationPicker({
  current,
  source,
  city,
  countries,
}: {
  current: string | null
  source: 'chosen' | 'detected' | null
  city: string | null
  countries: { code: string; name: string }[]
}) {
  const currentName = countries.find((c) => c.code === current)?.name
  const status = !current
    ? 'Choose where you are to see help near you.'
    : source === 'detected'
      ? `Showing help for ${city ? `${city}, ` : ''}${currentName}, based on your connection.`
      : `Showing help for ${currentName}.`

  return (
    <form action={setCountry} className="flex flex-col gap-3 rounded-2xl border bg-card p-4 md:flex-row md:items-center md:justify-between">
      <p className="flex items-center gap-2 text-sm leading-relaxed text-card-foreground">
        <MapPin aria-hidden="true" className="size-4 shrink-0 text-primary" />
        {status}
      </p>
      <div className="flex items-center gap-2">
        <label htmlFor="country" className="sr-only">
          Your country
        </label>
        <select
          id="country"
          name="country"
          defaultValue={source === 'chosen' && current ? current : 'AUTO'}
          className="h-10 max-w-56 rounded-full border bg-background px-3 text-sm"
        >
          <option value="AUTO">Detect automatically</option>
          {countries.map((c) => (
            <option key={c.code} value={c.code}>
              {c.name}
            </option>
          ))}
        </select>
        <SaveButton />
      </div>
    </form>
  )
}
