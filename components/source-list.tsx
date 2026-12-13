type Source = { name: string; url: string }

export function SourceList({
  sources,
  label = 'Sources',
  inverted,
}: {
  sources: Source[]
  label?: string
  inverted?: boolean
}) {
  if (sources.length === 0) return null
  return (
    <div className="flex flex-col gap-2">
      <p className={`text-xs font-bold tracking-wider uppercase ${inverted ? 'opacity-80' : 'text-muted-foreground'}`}>
        {label} <span className="font-semibold normal-case tracking-normal">· {sources.length} independent</span>
      </p>
      <ul className="flex flex-wrap gap-2">
        {sources.map((s) => (
          <li key={s.url + s.name}>
            <a
              href={s.url}
              target="_blank"
              rel="noopener noreferrer"
              className={`inline-flex rounded-full border px-3 py-1 text-xs font-semibold leading-relaxed underline-offset-4 transition-colors hover:underline ${
                inverted
                  ? 'border-secondary-foreground/25 text-secondary-foreground hover:bg-secondary-foreground/10'
                  : 'bg-background text-foreground hover:border-primary hover:text-primary'
              }`}
            >
              {s.name}
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  )
}
