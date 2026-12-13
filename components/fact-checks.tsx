import { cms } from '@/lib/cms'
import { SectionHeading } from './section-heading'
import { ShareButton } from './share-button'

const verdictStyles: Record<string, string> = {
  False: 'bg-destructive text-primary-foreground',
  Misleading: 'bg-signal text-signal-foreground',
  Unproven: 'bg-muted text-foreground',
  True: 'bg-primary text-primary-foreground',
}

export async function FactChecks() {
  const checks = (await cms.getEntries('factchecks'))
    .filter((e) => e.data.status === 'published')
    .sort((a, b) => String(b.data.date).localeCompare(String(a.data.date)))

  return (
    <section id="fact-checks" aria-labelledby="fact-checks-title" className="border-t">
      <div className="mx-auto flex max-w-6xl flex-col gap-10 px-4 py-16 md:px-6 md:py-20">
        <SectionHeading
          id="fact-checks-title"
          eyebrow="Viral stories, checked"
          title="Seen it in your feed? Here's the truth."
          description="Claims spreading online right now, rated against the evidence — with the source so you can check for yourself."
        />
        <ul className="grid gap-4 md:grid-cols-2">
          {checks.map((c) => (
            <li key={c.slug}>
              <article id={`fact-${c.slug}`} className="flex h-full flex-col gap-4 rounded-2xl border bg-card p-6">
                <div className="flex items-start justify-between gap-4">
                  <p className="text-xs font-semibold text-muted-foreground">
                    {c.data.spreadOn ? `Spreading on ${c.data.spreadOn}` : 'Viral claim'}
                  </p>
                  <span
                    className={`shrink-0 rounded-md px-2.5 py-1 text-xs font-bold tracking-wider uppercase ${verdictStyles[c.data.verdict]}`}
                  >
                    <span className="sr-only">Verdict: </span>
                    {c.data.verdict}
                  </span>
                </div>
                <h3 className="font-heading text-xl leading-snug font-bold text-balance">
                  &ldquo;{c.data.claim}&rdquo;
                </h3>
                <p className="leading-relaxed text-muted-foreground">{c.data.explanation}</p>
                <div className="mt-auto flex flex-wrap items-center justify-between gap-3">
                  {c.data.sourceName && c.data.sourceUrl && (
                    <a
                      href={c.data.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm font-semibold text-primary underline decoration-2 underline-offset-4 hover:opacity-80"
                    >
                      Evidence: {c.data.sourceName}
                      <span className="sr-only"> (opens in a new tab)</span>
                    </a>
                  )}
                  <ShareButton
                    anchorId={`fact-${c.slug}`}
                    title={`Fact check: ${c.data.claim}`}
                    text={`Fact check — "${c.data.claim}" is rated ${String(c.data.verdict).toUpperCase()}. ${c.data.explanation}`}
                  />
                </div>
              </article>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
