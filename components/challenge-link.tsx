'use client'

import { Flag } from 'lucide-react'

export const CHALLENGE_EVENT = 'civic:challenge'

export function ChallengeLink({ target, label, inverted }: { target: string; label: string; inverted?: boolean }) {
  return (
    <a
      href="#contribute"
      onClick={() => {
        window.dispatchEvent(new CustomEvent(CHALLENGE_EVENT, { detail: { target } }))
      }}
      className={`inline-flex items-center gap-1.5 rounded-full px-2 py-1.5 text-sm font-semibold underline-offset-4 hover:underline ${
        inverted ? 'text-secondary-foreground' : 'text-muted-foreground hover:text-foreground'
      }`}
    >
      <Flag className="size-4" aria-hidden="true" />
      Challenge this
      <span className="sr-only"> {label} with a counter-source</span>
    </a>
  )
}
