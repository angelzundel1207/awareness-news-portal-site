import { formatDate } from 'v0-cms/react'
import { cms } from '@/lib/cms'
import { SectionHeading } from './section-heading'
import { ShareButton } from './share-button'
import { SourceList } from './source-list'
import { ChallengeLink } from './challenge-link'

export async function Briefings() {
  const entries = (await cms.getEntries('briefings'))
    .filter((e) => e.data.status === 'published')
    .sort((a, b) => String(b.data.date).localeCompare(String(a.data.date)))

  const [lead, ...rest] = entries
  if (!lead) return null

  return (
    <section id="briefings" aria-labelledby="briefings-title" className="border-t bg-card">
      <div className="mx-auto flex max-w-6xl flex-col gap-10 px-4 py-16 md:px-6 md:py-20">
        <SectionHeading
          id="briefings-title"
          eyebrow="Today's briefing"
          title="What's happening, and why it matters"
          description="Short, sourced summaries of the stories everyone is talking about — no outrage, no clickbait."
        />
        <div className="grid gap-6 lg:grid-cols-5">
          <article
            id={`briefing-${lead.slug}`}
            className="flex flex-col gap-4 rounded-2xl bg-secondary p-6 text-secondary-foreground md:p-8 lg:col-span-3"
          >
            <Meta category={lead.data.category} region={lead.data.region} date={lead.data.date} inverted />
            <h3 className="font-heading text-2xl font-bold text-balance md:text-3xl">{lead.data.title}</h3>
            <p className="leading-relaxed opacity-90">{lead.data.summary}</p>
            {lead.data.whyItMatters && (
              <div className="flex flex-col gap-1 rounded-xl bg-signal p-4 text-signal-foreground">
                <p className="text-xs font-bold tracking-wider uppercase">Why it matters</p>
                <p className="leading-relaxed">{lead.data.whyItMatters}</p>
              </div>
            )}
            <CardFooter
              slug={lead.slug}
              title={lead.data.title}
              summary={lead.data.summary}
              sources={lead.data.sources}
              inverted
            />
          </article>
          <div className="flex flex-col gap-4 lg:col-span-2">
            {rest.map((b) => (
              <article key={b.slug} id={`briefing-${b.slug}`} className="flex flex-col gap-3 rounded-2xl border p-5">
                <Meta category={b.data.category} region={b.data.region} date={b.data.date} />
                <h3 className="font-heading text-lg leading-snug font-bold text-balance">{b.data.title}</h3>
                <p className="text-sm leading-relaxed text-muted-foreground">{b.data.summary}</p>
                <CardFooter slug={b.slug} title={b.data.title} summary={b.data.summary} sources={b.data.sources} />
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

function Meta({
  category,
  region,
  date,
  inverted,
}: {
  category: string
  region: string
  date: string | Date
  inverted?: boolean
}) {
  return (
    <p className={`flex flex-wrap items-center gap-2 text-xs font-semibold ${inverted ? 'opacity-80' : 'text-muted-foreground'}`}>
      <span className={`rounded-full px-2 py-0.5 ${inverted ? 'bg-primary text-primary-foreground' : 'bg-muted text-foreground'}`}>
        {category}
      </span>
      <span>{region}</span>
      <span aria-hidden="true">·</span>
      <time dateTime={isoDate(date)}>{formatDate(isoDate(date))}</time>
    </p>
  )
}

function isoDate(date: string | Date) {
  return typeof date === 'string' ? date : date.toISOString().slice(0, 10)
}

function CardFooter({
  slug,
  title,
  summary,
  sources,
  inverted,
}: {
  slug: string
  title: string
  summary: string
  sources: { name: string; url: string }[]
  inverted?: boolean
}) {
  return (
    <div className="mt-auto flex flex-col gap-4 pt-2">
      <SourceList sources={sources} inverted={inverted} />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <ChallengeLink target={`Briefing: ${title}`} label="briefing" inverted={inverted} />
        <ShareButton anchorId={`briefing-${slug}`} title={title} text={`${title} — ${summary}`} itemLabel="briefing" />
      </div>
    </div>
  )
}
