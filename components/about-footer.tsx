export function AboutFooter() {
  return (
    <footer id="about" aria-labelledby="about-title" className="border-t">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-16 md:grid-cols-3 md:px-6">
        <div className="flex flex-col gap-3 md:col-span-2">
          <p className="text-sm font-bold tracking-wider text-primary uppercase">About the project</p>
          <h2 id="about-title" className="font-heading text-3xl font-bold tracking-tight text-balance">
            Timely facts for informed discussions and civic action.
          </h2>
          <p className="max-w-prose leading-relaxed text-muted-foreground">
            The Civic Signal is a public awareness and news portal that informs and sensitises people on daily news, viral
            stories and critical societal issues worldwide. It exists to fight disinformation — and to make the next
            step obvious: what citizens can actually do, and where to find local and global resources to help.
          </p>
        </div>
        <dl className="flex flex-col gap-4 text-sm">
          <div className="flex flex-col gap-1">
            <dt className="font-bold">Made by</dt>
            <dd className="text-muted-foreground">Angelica Zundel</dd>
          </div>
          <div className="flex flex-col gap-1">
            <dt className="font-bold">Our promise</dt>
            <dd className="leading-relaxed text-muted-foreground">
              Every story links to its source. Corrections are made openly.
            </dd>
          </div>
          <div className="flex flex-col gap-1">
            <dt className="font-bold">Jump to</dt>
            <dd className="flex flex-wrap gap-x-4 gap-y-1">
              <a href="#briefings" className="underline underline-offset-4">Today</a>
              <a href="#fact-checks" className="underline underline-offset-4">Fact checks</a>
              <a href="#issues" className="underline underline-offset-4">How to help</a>
            </dd>
          </div>
        </dl>
      </div>
      <div className="border-t">
        <p className="mx-auto max-w-6xl px-4 py-6 text-xs text-muted-foreground md:px-6">
          {'© 2026 The Civic Signal · Angelica Zundel. In an emergency, contact your local emergency services.'}
        </p>
      </div>
    </footer>
  )
}
