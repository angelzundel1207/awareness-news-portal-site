import type { Metadata } from 'next'
import { getLatestEdition } from '@/lib/news/edition'
import { EXCLUDED_SOURCES, MIN_REGIONS, MIN_SOURCES, NEWS_SOURCES } from '@/lib/news/sources'

export const metadata: Metadata = {
  title: 'How we choose sources | The Civic Signal',
  description: 'The independent newsrooms behind our daily issue map, why each was chosen, and what each is covering today.',
}

export default async function SourcesPage() {
  const edition = await getLatestEdition().catch(() => null)
  const coverage = new Map<string, { id: string; headline: string }[]>()
  for (const issue of edition?.issues ?? []) {
    for (const id of issue.sourceIds) coverage.set(id, [...(coverage.get(id) ?? []), { id: issue.id, headline: issue.headline }])
  }

  return (
    <main className="mx-auto flex max-w-4xl flex-col gap-12 px-4 py-12 md:px-6 md:py-16">
      <a href="/" className="text-sm font-semibold text-primary underline-offset-4 hover:underline">
        Back to today
      </a>
      <header className="flex flex-col gap-4">
        <p className="text-sm font-bold tracking-wider text-primary uppercase">Methodology</p>
        <h1 className="font-heading text-4xl font-bold tracking-tight text-balance md:text-5xl">How we choose sources</h1>
        <p className="text-lg leading-relaxed text-muted-foreground text-pretty">
          No single outlet decides what counts as a major issue. We read the world desks of {NEWS_SOURCES.length} newsrooms on four
          continents, chosen for legal independence rules, public accountability and a record of corrections. A story becomes
          one of today&apos;s issues only when at least {MIN_SOURCES} of them, from {MIN_REGIONS} or more regions, cover it.
        </p>
      </header>

      <section aria-labelledby="rules" className="flex flex-col gap-4">
        <h2 id="rules" className="font-heading text-2xl font-bold">The rules</h2>
        <ul className="flex flex-col gap-3 leading-relaxed">
          <li><span className="font-semibold">Consensus, not choice.</span> Issues are ranked by how many independent outlets and regions cover them, not by our editorial judgement.</li>
          <li><span className="font-semibold">Their words, side by side.</span> We show each outlet&apos;s own headline and summary, so differences in framing stay visible.</li>
          <li><span className="font-semibold">Figures are checked against each other.</span> A number is marked as confirmed only when two or more outlets report it. Single-outlet figures are labelled.</li>
          <li><span className="font-semibold">Updated through the day.</span> The map refreshes automatically every few hours and every morning, and it keeps each past edition.</li>
        </ul>
      </section>

      <section aria-labelledby="list" className="flex flex-col gap-6">
        <h2 id="list" className="font-heading text-2xl font-bold">The newsrooms, and what they are covering today</h2>
        <ul className="flex flex-col gap-4">
          {NEWS_SOURCES.map((s) => {
            const today = coverage.get(s.id) ?? []
            return (
              <li key={s.id} className="flex flex-col gap-3 rounded-2xl border bg-card p-5 text-card-foreground">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="font-heading text-lg font-bold">
                    <a href={s.homepage} target="_blank" rel="noopener noreferrer" className="underline-offset-4 hover:underline">
                      {s.name}<span className="sr-only"> (opens in a new tab)</span>
                    </a>
                  </h3>
                  <p className="text-sm text-muted-foreground">{s.kind} · {s.country} · {s.region}</p>
                </div>
                <p className="text-sm leading-relaxed"><span className="font-semibold">Why: </span>{s.why}</p>
                <p className="text-sm leading-relaxed text-muted-foreground"><span className="font-semibold text-foreground">Ownership: </span>{s.ownership}</p>
                <div className="text-sm leading-relaxed">
                  <p className="font-semibold">Today&apos;s issues it covers ({today.length})</p>
                  {today.length > 0 ? (
                    <ul className="mt-1 flex flex-col gap-1">
                      {today.map((t) => (
                        <li key={t.id}><a href={`/#live-${t.id}`} className="text-primary underline-offset-4 hover:underline">{t.headline}</a></li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-muted-foreground">None of today&apos;s issues so far.</p>
                  )}
                </div>
              </li>
            )
          })}
        </ul>
      </section>

      <section aria-labelledby="excluded" className="flex flex-col gap-4">
        <h2 id="excluded" className="font-heading text-2xl font-bold">Who is not on the list, and why</h2>
        <ul className="flex flex-col gap-3">
          {EXCLUDED_SOURCES.map((e) => (
            <li key={e.name} className="leading-relaxed"><span className="font-semibold">{e.name}. </span>{e.reason}</li>
          ))}
        </ul>
        <p className="leading-relaxed text-muted-foreground">
          Disaster alerts come from GDACS, run by the United Nations and the European Commission. Help links point to national
          Red Cross and Red Crescent societies, UN agencies and official emergency services.
        </p>
      </section>
    </main>
  )
}
