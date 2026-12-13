'use client'

import { useState } from 'react'
import { Check, Share2 } from 'lucide-react'

type ShareButtonProps = {
  anchorId: string
  title: string
  text: string
  itemLabel?: string
}

export function ShareButton({ anchorId, title, text, itemLabel = 'fact check' }: ShareButtonProps) {
  const [copied, setCopied] = useState(false)

  async function handleShare() {
    const url = `${window.location.origin}${window.location.pathname}#${anchorId}`

    if (navigator.share) {
      try {
        await navigator.share({ title, text, url })
        return
      } catch (error) {
        if (error instanceof DOMException && error.name === 'AbortError') return
      }
    }

    try {
      await navigator.clipboard.writeText(`${text}\n${url}`)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      window.prompt('Copy this link to share:', url)
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={handleShare}
        aria-label={`Share this ${itemLabel}`}
        className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full border bg-background px-3.5 py-1.5 text-sm font-semibold text-foreground transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
      >
        {copied ? (
          <Check className="size-4 text-primary" aria-hidden="true" />
        ) : (
          <Share2 className="size-4" aria-hidden="true" />
        )}
        <span aria-hidden="true">{copied ? 'Link copied' : 'Share'}</span>
      </button>
      <span className="sr-only" role="status" aria-live="polite">
        {copied ? `Link to this ${itemLabel} copied to clipboard` : ''}
      </span>
    </>
  )
}
