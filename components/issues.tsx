import Image from 'next/image'
import { ArrowUpRight } from 'lucide-react'
import { cms } from '@/lib/cms'
import { SectionHeading } from './section-heading'
import { ShareButton } from './share-button'

export async function Issues() {
  const [issues, resources] = await Promise.all([cms.getEntries('issues'), cms.getEntries('resources')])
  const published = issues.filter((i) => i.data.status === 'published').sort((a, b) => a.data.order - b.data.order)
  const liveResources = resources.filter((r) => r.data.status === 'published')

  return (
    <section id="issues" aria-labelledby="issues-title" className="border-t bg-card">
      <div className="mx-auto flex max-w-6xl flex-col gap-12 px-4 py-16 md:px-6 md:py-20">
        <SectionHeading
          id="issues-title"
          eyebrow="Critical issues · How you can help"
          title="Awareness is the first step. Here's the second."
          description="For each issue: what's going on, what you can do today, and trusted organisations — global and local — where you can get help, volunteer, donate or learn more."
        />
        <div className="flex flex-col gap-8">
          {published.map((issue) => {
            const links = liveResources
              .filter((r) => r.data.issue === issue.slug)
              .sort((a, b) => a.data.scope.localeCompare(b.data.scope))
            return (
              <article
                key={issue.slug}
                id={`issue-card-${issue.slug}`}
                aria-labelledby={`issue-${issue.slug}`}
                className="grid gap-6 rounded-2xl border bg-background p-5 md:p-8 lg:grid-cols-12"
              >
                {issue.data.image && (
                  <Image
                    src={issue.data.image}
                    alt={issue.data.imageAlt ?? ''}
                    width={800}
                    height={600}
                    className="aspect-[4/3] w-full rounded-xl object-cover lg:col-span-4"
                  />
                )}
                <div className={`flex flex-col gap-4 ${issue.data.image ? 'lg:col-span-4' : 'lg:col-span-6'}`}>
                  <div className="flex items-start justify-between gap-4">
                    <h3 id={`issue-${issue.slug}`} className="font-heading text-2xl font-bold text-balance">
                      {issue.data.title}
                    </h3>
                    <ShareButton
                      anchorId={`issue-card-${issue.slug}`}
                      title={issue.data.title}
                      text={`${issue.data.title} — ${issue.data.summary} Here's how you can help:`}
                      itemLabel="issue"
                    />
                  </div>
                  <p className="leading-relaxed text-muted-foreground">{issue.data.summary}</p>
                  {issue.data.keyFacts.length > 0 && (
                    <div className="flex flex-col gap-2">
                      <p className="text-xs font-bold tracking-wider uppercase">What you can do today</p>
                      <ul className="flex flex-col gap-2">
                        {issue.data.keyFacts.map((fact) => (
                          <li key={fact} className="flex gap-3 text-sm leading-relaxed">
                            <span aria-hidden="true" className="mt-2 size-2 shrink-0 rounded-full bg-signal ring-2 ring-foreground/80" />
                            {fact}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
                <div className={`flex flex-col gap-3 ${issue.data.image ? 'lg:col-span-4' : 'lg:col-span-6'}`}>
                  <p className="text-xs font-bold tracking-wider uppercase">Where to turn</p>
                  <ul className="flex flex-col gap-2">
                    {links.map((r) => (
                      <li key={r.slug}>
                        <a
                          href={r.data.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="group flex flex-col gap-1.5 rounded-xl border bg-card p-4 transition-colors hover:border-primary"
                        >
                          <span className="flex items-center gap-2 text-xs font-semibold">
                            <span className="rounded-full bg-primary px-2 py-0.5 text-primary-foreground">{r.data.action}</span>
                            <span className="text-muted-foreground">
                              {r.data.scope === 'Local' ? `Local · ${r.data.region ?? ''}` : 'Global'}
                            </span>
                          </span>
                          <span className="flex items-start justify-between gap-2 font-semibold leading-snug">
                            {r.data.name}
                            <ArrowUpRight
                              aria-hidden="true"
                              className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-primary"
                            />
                          </span>
                          <span className="text-sm leading-relaxed text-muted-foreground">{r.data.description}</span>
                          <span className="sr-only">(opens in a new tab)</span>
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              </article>
            )
          })}
        </div>
        <p className="rounded-xl bg-muted p-4 text-sm leading-relaxed">
          <span className="font-semibold">Outside the listed regions?</span> Global directories above (Red Cross &amp; Red
          Crescent, Find A Helpline, FoodBanking Network) point you to the organisation serving your country. In an
          emergency, always call your local emergency number first.
        </p>
      </div>
    </section>
  )
}
