'use client'

import { useDeferredValue, useEffect, useMemo, useRef, useState } from 'react'
import { Search, X } from 'lucide-react'

export type SearchItem = {
  type: 'Today' | 'Briefing' | 'Fact check' | 'Issue' | 'Resource'
  title: string
  text: string
  issue?: string
  issueTitle?: string
  href: string
}

export function SiteSearch({ items, issues }: { items: SearchItem[]; issues: { slug: string; title: string }[] }) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const [query, setQuery] = useState('')
  const [issue, setIssue] = useState('all')
  const deferred = useDeferredValue(query)

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        open()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  function open() {
    dialogRef.current?.showModal()
    requestAnimationFrame(() => inputRef.current?.focus())
  }

  function close() {
    dialogRef.current?.close()
  }

  const results = useMemo(() => {
    const terms = deferred.toLowerCase().split(/\s+/).filter(Boolean)
    return items.filter((item) => {
      if (issue !== 'all' && item.issue !== issue) return false
      if (terms.length === 0) return issue !== 'all'
      const haystack = `${item.title} ${item.text} ${item.issueTitle ?? ''} ${item.type}`.toLowerCase()
      return terms.every((t) => haystack.includes(t))
    })
  }, [items, deferred, issue])

  const hasFilter = deferred.trim() !== '' || issue !== 'all'

  return (
    <>
      <button
        type="button"
        onClick={open}
        aria-haspopup="dialog"
        className="flex size-9 items-center justify-center rounded-full border text-foreground transition-colors hover:bg-muted lg:w-auto lg:gap-2 lg:px-3"
      >
        <Search className="size-4" aria-hidden="true" />
        <span className="sr-only lg:not-sr-only lg:text-sm lg:font-medium lg:text-muted-foreground">Search</span>
      </button>

      <dialog
        ref={dialogRef}
        aria-labelledby="search-title"
        onClick={(e) => {
          if (e.target === dialogRef.current) close()
        }}
        onKeyDown={(e) => {
          // A focused type="search" input consumes Escape to clear itself, so the dialog never receives cancel.
          if (e.key === 'Escape') {
            e.preventDefault()
            close()
          }
        }}
        className="m-0 h-dvh max-h-none w-full max-w-none bg-transparent p-0 backdrop:bg-foreground/40 backdrop:backdrop-blur-sm sm:mx-auto sm:mt-[10vh] sm:h-auto sm:max-w-2xl"
      >
        <div className="flex h-full flex-col overflow-hidden bg-background text-foreground sm:max-h-[75vh] sm:rounded-2xl sm:border sm:shadow-xl">
          <div className="flex flex-col gap-3 border-b p-4">
            <div className="flex items-center justify-between gap-3">
              <h2 id="search-title" className="font-heading text-lg font-bold">
                Search the site
              </h2>
              <button
                type="button"
                onClick={close}
                className="flex size-9 items-center justify-center rounded-full hover:bg-muted"
              >
                <X className="size-4" aria-hidden="true" />
                <span className="sr-only">Close search</span>
              </button>
            </div>
            <div className="flex items-center gap-2 rounded-lg border bg-card px-3 focus-within:outline-2 focus-within:outline-ring">
              <Search className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
              <label htmlFor="site-search-input" className="sr-only">
                Search briefings, fact checks, issues and resources
              </label>
              <input
                ref={inputRef}
                id="site-search-input"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Try “vaccines”, “flood” or “food bank”"
                autoComplete="off"
                className="w-full bg-transparent py-2.5 leading-relaxed outline-none placeholder:text-muted-foreground"
              />
            </div>
            <div role="group" aria-label="Filter by issue" className="flex gap-2 overflow-x-auto pb-1">
              {[{ slug: 'all', title: 'All issues' }, ...issues].map((i) => (
                <button
                  key={i.slug}
                  type="button"
                  aria-pressed={issue === i.slug}
                  onClick={() => setIssue(i.slug)}
                  className="shrink-0 rounded-full border px-3 py-1 text-sm font-medium transition-colors hover:bg-muted aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-primary-foreground"
                >
                  {i.title}
                </button>
              ))}
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-2">
            <p role="status" aria-live="polite" className="px-2 py-2 text-sm text-muted-foreground">
              {hasFilter
                ? `${results.length} ${results.length === 1 ? 'result' : 'results'}`
                : 'Type to search, or pick an issue to see everything related to it.'}
            </p>
            {results.length > 0 && (
              <ul className="flex flex-col">
                {results.map((r) => (
                  <li key={r.href + r.title}>
                    <a
                      href={r.href}
                      onClick={close}
                      className="flex flex-col gap-1 rounded-xl p-3 transition-colors hover:bg-muted focus-visible:bg-muted"
                    >
                      <span className="flex flex-wrap items-center gap-2 text-xs font-semibold text-muted-foreground">
                        <span className="rounded-full bg-muted px-2 py-0.5 text-foreground">{r.type}</span>
                        {r.issueTitle && <span>{r.issueTitle}</span>}
                      </span>
                      <span className="font-semibold leading-snug text-balance">{r.title}</span>
                      <span className="line-clamp-2 text-sm leading-relaxed text-muted-foreground">{r.text}</span>
                    </a>
                  </li>
                ))}
              </ul>
            )}
            {hasFilter && results.length === 0 && (
              <p className="px-2 pb-4 text-sm leading-relaxed">
                Nothing matches yet.{' '}
                <a href="#contribute" onClick={close} className="font-semibold text-primary underline underline-offset-4">
                  Suggest this issue
                </a>{' '}
                and we&apos;ll look into it.
              </p>
            )}
          </div>
        </div>
      </dialog>
    </>
  )
}
