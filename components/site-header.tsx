import { ThemeToggle } from '@/components/theme-toggle'
import { SiteSearch, type SearchItem } from '@/components/site-search'

const links = [
  { href: '#today', label: 'Today' },
  { href: '#briefings', label: 'Briefings' },
  { href: '#fact-checks', label: 'Fact checks' },
  { href: '#issues', label: 'Issues' },
  { href: '#verify', label: 'Verify' },
  { href: '#contribute', label: 'Contribute' },
  { href: '#about', label: 'About' },
]

export function SiteHeader({
  searchItems,
  searchIssues,
}: {
  searchItems: SearchItem[]
  searchIssues: { slug: string; title: string }[]
}) {
  return (
    <header className="sticky top-0 z-40 border-b bg-background/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 md:px-6">
        <a href="#top" className="flex shrink-0 items-center gap-2 whitespace-nowrap font-heading text-base font-bold tracking-tight sm:text-lg">
          <span aria-hidden="true" className="flex size-7 items-center justify-center rounded-md bg-signal">
            <span className="size-2.5 rounded-full bg-signal-foreground" />
          </span>
          The Civic Signal
        </a>
        <nav aria-label="Sections" className="hidden md:block">
          <ul className="flex items-center gap-6 text-sm font-medium">
            {links.map((l) => (
              <li key={l.href}>
                <a href={l.href} className="text-muted-foreground transition-colors hover:text-foreground">
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="flex items-center gap-2">
          <SiteSearch items={searchItems} issues={searchIssues} />
          <ThemeToggle />
          <a
            href="#issues"
            className="whitespace-nowrap rounded-full bg-primary px-3 py-2 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90 sm:px-4"
          >
            <span className="sm:hidden">Help</span>
            <span className="hidden sm:inline">How can I help?</span>
          </a>
        </div>
      </div>
      <nav aria-label="Sections" className="border-t md:hidden">
        <ul className="mx-auto flex max-w-6xl items-center gap-5 overflow-x-auto px-4 py-2 text-sm font-medium">
          {links.map((l) => (
            <li key={l.href} className="shrink-0">
              <a href={l.href} className="text-muted-foreground transition-colors hover:text-foreground">
                {l.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  )
}
