import { formatDate } from 'v0-cms/react'
import { cms } from '@/lib/cms'
import { SiteHeader } from '@/components/site-header'
import type { SearchItem } from '@/components/site-search'
import { Hero } from '@/components/hero'
import { Briefings } from '@/components/briefings'
import { FactChecks } from '@/components/fact-checks'
import { Issues } from '@/components/issues'
import { Verify } from '@/components/verify'
import { Contribute } from '@/components/contribute'
import { AboutFooter } from '@/components/about-footer'
import { TodaysIssues } from '@/components/todays-issues'
import { after } from 'next/server'
import { getLatestEdition, isStale, refreshEdition } from '@/lib/news/edition'
import { getUserLocation } from '@/lib/location'
import { countryName } from '@/lib/news/countries'

export const dynamic = 'force-dynamic'
export const maxDuration = 60

async function getSearchIndex() {
  const [briefings, factchecks, issues, resources] = await Promise.all([
    cms.getEntries('briefings'),
    cms.getEntries('factchecks'),
    cms.getEntries('issues'),
    cms.getEntries('resources'),
  ])
  const live = <T extends { data: { status: string } }>(list: T[]) => list.filter((e) => e.data.status === 'published')
  const liveIssues = live(issues).sort((a, b) => a.data.order - b.data.order)
  const titles = new Map(liveIssues.map((i) => [i.slug, i.data.title]))

  const items: SearchItem[] = [
    ...live(briefings).map((b) => ({
      type: 'Briefing' as const,
      title: b.data.title,
      text: `${b.data.summary} ${b.data.category} ${b.data.region}`,
      issue: b.data.issue,
      issueTitle: b.data.issue ? titles.get(b.data.issue) : undefined,
      href: `#briefing-${b.slug}`,
    })),
    ...live(factchecks).map((f) => ({
      type: 'Fact check' as const,
      title: `"${f.data.claim}" — ${f.data.verdict}`,
      text: f.data.explanation,
      issue: f.data.issue,
      issueTitle: f.data.issue ? titles.get(f.data.issue) : undefined,
      href: `#fact-${f.slug}`,
    })),
    ...liveIssues.map((i) => ({
      type: 'Issue' as const,
      title: i.data.title,
      text: i.data.summary,
      issue: i.slug,
      issueTitle: i.data.title,
      href: `#issue-card-${i.slug}`,
    })),
    ...live(resources).map((r) => ({
      type: 'Resource' as const,
      title: r.data.name,
      text: `${r.data.description} ${r.data.action} ${r.data.region ?? r.data.scope}`,
      issue: r.data.issue,
      issueTitle: titles.get(r.data.issue),
      href: `#issue-card-${r.data.issue}`,
    })),
  ]

  return { items, issues: liveIssues.map((i) => ({ slug: i.slug, title: i.data.title })), briefings: live(briefings) }
}

async function loadEdition() {
  try {
    let edition = await getLatestEdition()
    if (!edition) edition = await refreshEdition()
    else if (isStale(edition)) after(() => refreshEdition().catch(() => null))
    return edition
  } catch {
    return null
  }
}

export default async function Page() {
  const [{ items, issues, briefings }, edition, location] = await Promise.all([getSearchIndex(), loadEdition(), getUserLocation()])
  const latest = briefings
    .map((b) => String(b.data.date))
    .sort()
    .at(-1)

  const liveItems: SearchItem[] = (edition?.issues ?? []).map((i) => ({
    type: 'Today' as const,
    title: i.headline,
    text: `${i.category} ${i.countries.map(countryName).join(' ')} ${i.keyTerms.join(' ')} ${i.takes.map((t) => t.title).join(' ')}`,
    href: `#live-${i.id}`,
  }))
  const updated = edition ? formatDate(edition.generatedAt) : latest ? formatDate(latest) : 'daily'

  return (
    <>
      <SiteHeader searchItems={[...liveItems, ...items]} searchIssues={issues} />
      <main>
        <Hero updated={updated} />
        <TodaysIssues edition={edition} location={location} />
        <Briefings />
        <FactChecks />
        <Issues />
        <Verify />
        <Contribute />
      </main>
      <AboutFooter />
    </>
  )
}
