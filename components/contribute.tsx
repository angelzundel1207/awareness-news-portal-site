import { cms } from '@/lib/cms'
import { SectionHeading } from './section-heading'
import { ContributeForm } from './contribute-form'

export async function Contribute() {
  const [briefings, factchecks] = await Promise.all([cms.getEntries('briefings'), cms.getEntries('factchecks')])
  const targets = [
    {
      group: 'Briefings',
      items: briefings.filter((b) => b.data.status === 'published').map((b) => `Briefing: ${b.data.title}`),
    },
    {
      group: 'Fact checks',
      items: factchecks.filter((f) => f.data.status === 'published').map((f) => `Fact check: ${f.data.claim}`),
    },
  ]

  return (
    <section id="contribute" aria-labelledby="contribute-title" className="scroll-mt-28 border-t">
      <div className="mx-auto flex max-w-6xl flex-col gap-10 px-4 py-16 md:px-6 md:py-20">
        <SectionHeading
          id="contribute-title"
          eyebrow="Help us get it right"
          title="Spotted something we missed?"
          description="Send a counter-source if you think a story is wrong, suggest an issue we should cover, or add an organisation that helps. We check everything before it goes live."
        />
        <ContributeForm targets={targets} />
      </div>
    </section>
  )
}
