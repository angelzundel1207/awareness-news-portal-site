import { formatDate } from 'v0-cms/react'
import { cms } from '@/lib/cms'
import { SiteHeader } from '@/components/site-header'
import { Hero } from '@/components/hero'
import { Briefings } from '@/components/briefings'
import { FactChecks } from '@/components/fact-checks'
import { Issues } from '@/components/issues'
import { Verify } from '@/components/verify'
import { AboutFooter } from '@/components/about-footer'

export default async function Page() {
  const briefings = await cms.getEntries('briefings')
  const latest = briefings
    .filter((b) => b.data.status === 'published')
    .map((b) => String(b.data.date))
    .sort()
    .at(-1)

  return (
    <>
      <SiteHeader />
      <main>
        <Hero updated={latest ? formatDate(latest) : 'daily'} />
        <Briefings />
        <FactChecks />
        <Issues />
        <Verify />
      </main>
      <AboutFooter />
    </>
  )
}
