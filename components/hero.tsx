import Image from 'next/image'

export function Hero({ updated }: { updated: string }) {
  return (
    <section id="top" className="mx-auto grid max-w-6xl gap-10 px-4 pt-12 pb-16 md:grid-cols-2 md:items-center md:px-6 md:pt-20">
      <div className="flex flex-col gap-6">
        <p className="flex items-center gap-2 text-sm font-semibold text-primary">
          <span aria-hidden="true" className="relative flex size-2.5">
            <span className="absolute inline-flex size-full animate-ping rounded-full bg-primary opacity-60 motion-reduce:hidden" />
            <span className="relative inline-flex size-2.5 rounded-full bg-primary" />
          </span>
          Updated {updated}
        </p>
        <h1 className="font-heading text-4xl leading-tight font-bold tracking-tight text-balance md:text-6xl">
          Know the facts. Then{' '}
          <span className="bg-signal px-1 text-signal-foreground [box-decoration-break:clone]">do something</span>{' '}
          about them.
        </h1>
        <p className="max-w-prose text-lg leading-relaxed text-muted-foreground text-pretty">
          Daily news in plain language, viral stories checked against the evidence, and the critical issues shaping our
          communities — each paired with real ways you can help, close to home or around the world.
        </p>
        <div className="flex flex-wrap gap-3">
          <a
            href="#briefings"
            className="rounded-full bg-foreground px-5 py-3 text-sm font-semibold text-background transition-opacity hover:opacity-90"
          >
            Read today&apos;s briefing
          </a>
          <a
            href="#fact-checks"
            className="rounded-full border border-foreground/20 px-5 py-3 text-sm font-semibold transition-colors hover:bg-muted"
          >
            Check a viral claim
          </a>
        </div>
      </div>
      <div className="relative">
        <Image
          src="/images/hero-community.png"
          alt="Neighbours of different ages gathered around a community notice board, reading and talking together"
          width={1200}
          height={900}
          priority
          className="aspect-[4/3] w-full rounded-2xl object-cover"
        />
        <p className="absolute -bottom-4 left-4 max-w-xs rounded-xl bg-card p-4 text-sm leading-relaxed shadow-lg md:-left-6">
          <span className="font-heading font-bold">Informed people protect each other.</span> Share facts, not fear.
        </p>
      </div>
    </section>
  )
}
