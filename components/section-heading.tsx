export function SectionHeading({
  id,
  eyebrow,
  title,
  description,
}: {
  id: string
  eyebrow: string
  title: string
  description?: string
}) {
  return (
    <div className="flex max-w-2xl flex-col gap-3">
      <p className="text-sm font-bold tracking-wider text-primary uppercase">{eyebrow}</p>
      <h2 id={id} className="font-heading text-3xl font-bold tracking-tight text-balance md:text-4xl">
        {title}
      </h2>
      {description && <p className="text-lg leading-relaxed text-muted-foreground text-pretty">{description}</p>}
    </div>
  )
}
