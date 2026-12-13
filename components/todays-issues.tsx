import { AlertTriangle, ArrowUpRight, Phone } from 'lucide-react'
import type { Edition } from '@/lib/news/edition'
import type { DailyIssue } from '@/lib/news/cluster'
import type { UserLocation } from '@/lib/location'
import { sourceById, MIN_REGIONS, MIN_SOURCES } from '@/lib/news/sources'
import { allCountries, countryName, toAlpha3 } from '@/lib/news/countries'
import { helpFor, verifyTip } from '@/lib/help/directory'
import { SectionHeading } from '@/components/section-heading'
import { LocationPicker } from '@/components/location-picker'

const timeFormat = new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'UTC' })

function IssueCard({ issue, location }: { issue: DailyIssue; location: UserLocation }) {
  const help = helpFor(issue, location.country)
  const places = issue.countries.map(countryName).join(', ')

  return (
    <article id={`live-${issue.id}`} aria-labelledby={`live-${issue.id}-title`} className="flex scroll-mt-24 flex-col gap-5 rounded-2xl border bg-card p-5 text-card-foreground md:p-6">
      <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
        <span className="rounded-full bg-secondary px-2.5 py-1 text-secondary-foreground">{issue.category}</span>
        {places && <span className="text-muted-foreground">{places}</span>}
        {help.affected && <span className="rounded-full bg-signal px-2.5 py-1 text-signal-foreground">In your country</span>}
      </div>

      <div className="flex flex-col gap-2">
        <h3 id={`live-${issue.id}-title`} className="font-heading text-xl leading-snug font-bold text-balance md:text-2xl">
          {issue.headline}
        </h3>
        <p className="text-sm leading-relaxed text-muted-foreground">
          Covered by {issue.sourceIds.length} independent outlets in {issue.regions.length} regions:{' '}
          {issue.sourceIds.map((id) => sourceById.get(id)?.name ?? id).join(', ')}.
        </p>
      </div>

      {(issue.agreedFigures.length > 0 || issue.singleSourceFigures.length > 0) && (
        <dl className="grid gap-3 text-sm md:grid-cols-2">
          {issue.agreedFigures.length > 0 && (
            <div className="flex flex-col gap-1.5 rounded-xl bg-muted p-3">
              <dt className="font-semibold">Confirmed by two or more outlets</dt>
              {issue.agreedFigures.slice(0, 4).map((f) => (
                <dd key={f.figure} className="leading-relaxed">
                  {f.figure} <span className="text-muted-foreground">({f.sourceIds.map((id) => sourceById.get(id)?.name ?? id).join(', ')})</span>
                </dd>
              ))}
            </div>
          )}
          {issue.singleSourceFigures.length > 0 && (
            <div className="flex flex-col gap-1.5 rounded-xl border border-dashed p-3">
              <dt className="font-semibold">Reported by one outlet only</dt>
              {issue.singleSourceFigures.slice(0, 4).map((f) => (
                <dd key={f.figure} className="leading-relaxed">
                  {f.figure} <span className="text-muted-foreground">({sourceById.get(f.sourceId)?.name ?? f.sourceId})</span>
                </dd>
              ))}
            </div>
          )}
        </dl>
      )}

      <details className="group rounded-xl border">
        <summary className="cursor-pointer list-none px-4 py-3 text-sm font-semibold marker:hidden">
          What each source says ({issue.takes.length})
          <span className="ml-2 font-normal text-muted-foreground">Compare the wording to see how framing differs.</span>
        </summary>
        <ul className="flex flex-col divide-y border-t">
          {issue.takes.map((t) => {
            const source = sourceById.get(t.sourceId)
            return (
              <li key={t.url} className="flex flex-col gap-1 px-4 py-3">
                <p className="text-xs font-semibold text-primary">
                  {source?.name ?? t.sourceId}
                  {source && <span className="font-normal text-muted-foreground"> · {source.country}</span>}
                </p>
                <a href={t.url} target="_blank" rel="noopener noreferrer" className="font-medium leading-snug underline-offset-4 hover:underline">
                  {t.title}
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
                {t.summary && <p className="line-clamp-3 text-sm leading-relaxed text-muted-foreground">{t.summary}</p>}
              </li>
            )
          })}
        </ul>
      </details>

      <p className="flex gap-2 rounded-xl bg-muted p-3 text-sm leading-relaxed">
        <AlertTriangle aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-primary" />
        <span>
          <span className="font-semibold">Before you share: </span>
          {verifyTip(issue.category)}
        </span>
      </p>

      {(help.links.length > 0 || help.emergency) && (
        <div className="flex flex-col gap-3">
          <h4 className="font-heading text-base font-bold">How to help or get help</h4>
          {help.emergency && (
            <p className="flex items-center gap-2 rounded-xl bg-signal p-3 text-sm font-semibold text-signal-foreground">
              <Phone aria-hidden="true" className="size-4 shrink-0" />
              If you are in danger in {countryName(location.country!)}, call {help.emergency}.
            </p>
          )}
          <ul className="grid gap-2 md:grid-cols-2">
            {help.links.map((l) => (
              <li key={l.url}>
                <a
                  href={l.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex h-full flex-col gap-1 rounded-xl border p-3 transition-colors hover:bg-muted"
                >
                  <span className="text-xs font-semibold text-primary">{l.scope}</span>
                  <span className="flex items-center gap-1 font-semibold">
                    {l.label}
                    <ArrowUpRight aria-hidden="true" className="size-3.5" />
                    <span className="sr-only"> (opens in a new tab)</span>
                  </span>
                  <span className="text-sm leading-relaxed text-muted-foreground">{l.description}</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}
    </article>
  )
}

export function TodaysIssues({ edition, location }: { edition: Edition | null; location: UserLocation }) {
  const alpha3 = location.country ? toAlpha3(location.country) : undefined
  const localAlerts =
    edition?.alerts.filter(
      (a) =>
        a.level !== 'Green' &&
        location.country &&
        a.countries.some((c) => c === alpha3 || c.toLowerCase() === countryName(location.country!).toLowerCase()),
    ) ?? []
  const issues = edition
    ? [...edition.issues].sort((a, b) => Number(b.countries.includes(location.country ?? '')) - Number(a.countries.includes(location.country ?? '')))
    : []

  return (
    <section aria-labelledby="today-title" id="today" className="scroll-mt-20 border-t bg-background">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-4 py-16 md:px-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <SectionHeading
            id="today-title"
            eyebrow="Today's major issues"
            title="What the world's most trusted newsrooms are covering"
            description={`An issue is listed only when at least ${MIN_SOURCES} independent outlets from ${MIN_REGIONS} or more regions report it. We show each outlet's own words side by side, so you can compare them for yourself.`}
          />
          <a href="/sources" className="shrink-0 text-sm font-semibold text-primary underline-offset-4 hover:underline">
            How we choose sources
          </a>
        </div>

        <LocationPicker current={location.country} source={location.source} city={location.city} countries={allCountries()} />

        {localAlerts.length > 0 && (
          <div role="alert" className="flex flex-col gap-2 rounded-2xl bg-signal p-4 text-signal-foreground">
            <p className="font-heading font-bold">Active disaster alerts for {countryName(location.country!)}</p>
            <ul className="flex flex-col gap-1 text-sm">
              {localAlerts.map((a) => (
                <li key={a.url}>
                  <a href={a.url} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">
                    {a.level} alert: {a.title}
                  </a>
                </li>
              ))}
            </ul>
            <p className="text-xs">Source: Global Disaster Alert and Coordination System (UN and European Commission).</p>
          </div>
        )}

        {edition ? (
          <>
            <p className="text-sm text-muted-foreground">
              Updated {timeFormat.format(new Date(edition.generatedAt))} UTC from {edition.stats.articles} stories by{' '}
              {edition.stats.sourcesOk} of {edition.stats.sourcesTotal} outlets. Refreshed automatically through the day.
            </p>
            {issues.length > 0 ? (
              <div className="grid gap-6 lg:grid-cols-2">
                {issues.map((issue) => (
                  <IssueCard key={issue.id} issue={issue} location={location} />
                ))}
              </div>
            ) : (
              <p className="rounded-2xl border p-6 text-muted-foreground">No story met the coverage threshold in the latest update.</p>
            )}
          </>
        ) : (
          <p className="rounded-2xl border p-6 text-muted-foreground">
            {"Today's update is being prepared. Check back in a few minutes."}
          </p>
        )}
      </div>
    </section>
  )
}
