import { SectionHeading } from './section-heading'

const steps = [
  {
    title: 'Pause',
    body: 'Strong emotion — anger, fear, delight — is the hook. Before you share, take ten seconds.',
  },
  {
    title: 'Check the source',
    body: 'Who published it? Look them up outside the post itself. No author or date is a warning sign.',
  },
  {
    title: 'Find other coverage',
    body: 'If it’s true and important, trusted outlets or official bodies will be reporting it too.',
  },
  {
    title: 'Trace the original',
    body: 'Reverse-search images and video. Old footage is often recycled as “breaking news”.',
  },
]

export function Verify() {
  return (
    <section id="verify" aria-labelledby="verify-title" className="border-t bg-secondary text-secondary-foreground">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-16 md:px-6 md:py-20 lg:grid-cols-5">
        <div className="lg:col-span-2 [&_p]:text-secondary-foreground/80 [&_p:first-child]:text-signal">
          <SectionHeading
            id="verify-title"
            eyebrow="Fight disinformation"
            title="Four steps before you hit share"
            description="You are part of the information system. These habits slow down falsehoods — and they take less than a minute."
          />
        </div>
        <ol className="grid gap-4 sm:grid-cols-2 lg:col-span-3">
          {steps.map((s, i) => (
            <li key={s.title} className="flex flex-col gap-2 rounded-2xl border border-secondary-foreground/15 p-5">
              <span className="font-heading text-sm font-bold text-signal">Step {i + 1}</span>
              <h3 className="font-heading text-xl font-bold">{s.title}</h3>
              <p className="leading-relaxed text-secondary-foreground/80">{s.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
