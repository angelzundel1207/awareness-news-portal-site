import { XMLParser } from 'fast-xml-parser'
import { NEWS_SOURCES, type NewsSource } from './sources'

export type Article = {
  sourceId: string
  title: string
  summary: string
  url: string
  publishedAt: string
}

export type DisasterAlert = {
  title: string
  description: string
  url: string
  level: 'Green' | 'Orange' | 'Red'
  type: string
  countries: string[]
  date: string
}

const parser = new XMLParser({ ignoreAttributes: false, attributeNamePrefix: '@_', textNodeName: '#text' })
const MAX_AGE_MS = 36 * 60 * 60 * 1000

function text(value: unknown): string {
  if (value == null) return ''
  if (typeof value === 'string' || typeof value === 'number') return String(value)
  if (Array.isArray(value)) return text(value[0])
  if (typeof value === 'object') {
    const v = value as Record<string, unknown>
    return text(v['#text'] ?? v['@_href'] ?? '')
  }
  return ''
}

function clean(html: string) {
  return html
    .replace(/<!\[CDATA\[|\]\]>/g, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&#039;|&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/\s+/g, ' ')
    .trim()
}

async function fetchXml(url: string) {
  const res = await fetch(url, {
    headers: { 'User-Agent': 'Mozilla/5.0 (compatible; CivicSignalBot/1.0; +https://github.com/angelzundel1207)' },
    signal: AbortSignal.timeout(15000),
    cache: 'no-store',
  })
  if (!res.ok) throw new Error(`${res.status} ${url}`)
  return parser.parse(await res.text())
}

async function fetchSource(source: NewsSource): Promise<Article[]> {
  const doc = await fetchXml(source.feed)
  const items = doc?.rss?.channel?.item ?? doc?.['rdf:RDF']?.item ?? doc?.feed?.entry ?? []
  const list = Array.isArray(items) ? items : [items]
  const cutoff = Date.now() - MAX_AGE_MS

  return list
    .map((item: Record<string, unknown>) => {
      const date = new Date(text(item.pubDate ?? item['dc:date'] ?? item.updated ?? item.published))
      return {
        sourceId: source.id,
        title: clean(text(item.title)),
        summary: clean(text(item.description ?? item.summary)).slice(0, 400),
        url: text(item.link).trim(),
        publishedAt: Number.isNaN(date.getTime()) ? new Date().toISOString() : date.toISOString(),
      }
    })
    .filter((a) => a.title && a.url.startsWith('http') && new Date(a.publishedAt).getTime() >= cutoff)
}

export async function fetchAllArticles() {
  const results = await Promise.allSettled(NEWS_SOURCES.map(fetchSource))
  const articles: Article[] = []
  const failed: string[] = []
  results.forEach((r, i) => {
    if (r.status === 'fulfilled') articles.push(...r.value)
    else failed.push(NEWS_SOURCES[i].id)
  })
  return { articles, failed }
}

export async function fetchDisasterAlerts(): Promise<DisasterAlert[]> {
  try {
    const doc = await fetchXml('https://www.gdacs.org/xml/rss.xml')
    const items = doc?.rss?.channel?.item ?? []
    const cutoff = Date.now() - 7 * 24 * 60 * 60 * 1000
    return (Array.isArray(items) ? items : [items])
      .filter((i: Record<string, unknown>) => text(i['gdacs:iscurrent']) === 'true')
      .map((i: Record<string, unknown>) => {
        const raw = i['gdacs:country']
        const iso = text(i['gdacs:iso3'])
        return {
          title: clean(text(i.title)),
          description: clean(text(i.description)).slice(0, 300),
          url: text(i.link).replace('http://', 'https://'),
          level: (text(i['gdacs:alertlevel']) || 'Green') as DisasterAlert['level'],
          type: text(i['gdacs:eventtype']),
          countries: [iso, ...text(raw).split(',')].map((s) => s.trim()).filter(Boolean),
          date: new Date(text(i.pubDate)).toISOString(),
        }
      })
      .filter((a: DisasterAlert) => new Date(a.date).getTime() >= cutoff)
  } catch {
    return []
  }
}
