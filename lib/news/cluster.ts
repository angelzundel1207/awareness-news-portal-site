import { detectCountries } from './countries'
import type { Article } from './ingest'
import { MIN_REGIONS, MIN_SOURCES, sourceById } from './sources'

export type Category =
  | 'Conflict & security'
  | 'Natural disaster'
  | 'Humanitarian & displacement'
  | 'Health'
  | 'Climate & environment'
  | 'Food & economy'
  | 'Politics & governance'
  | 'Rights & justice'
  | 'Technology & information'

export type HelpNeed = 'emergency' | 'displacement' | 'health' | 'mental' | 'food' | 'conflict' | 'climate' | 'verify'

export type SourceTake = {
  sourceId: string
  title: string
  summary: string
  url: string
  publishedAt: string
}

export type DailyIssue = {
  id: string
  headline: string
  keyTerms: string[]
  category: Category
  hazard?: string
  countries: string[]
  sourceIds: string[]
  regions: string[]
  articleCount: number
  takes: SourceTake[]
  agreedFigures: { figure: string; sourceIds: string[] }[]
  singleSourceFigures: { figure: string; sourceId: string }[]
  helpNeeds: HelpNeed[]
}

const STOP = new Set(
  `about above after again against amid among also another around because been before being below between both
  could does doing down during each from further have having here into itself just more most much must news only
  other over said says same should since some such than that their them then there these they this those through
  under until very what when where which while will with would year years your week weeks today told says saying
  first last latest live update updates report reports reported video watch photos what's here's people world
  country countries government officials official says amid could would make made back like many time take
  new over call calls called three four five least more says ahead plan plans after following former says`.split(/\s+/),
)

const CATEGORY_RULES: { category: Category; hazard?: string; words: RegExp }[] = [
  { category: 'Natural disaster', hazard: 'Flooding', words: /\b(flood|floods|flooding|flash flood|monsoon|landslide|mudslide)\b/i },
  { category: 'Natural disaster', hazard: 'Earthquake', words: /\b(earthquake|quake|tsunami|aftershock)\b/i },
  { category: 'Natural disaster', hazard: 'Storm', words: /\b(cyclone|hurricane|typhoon|tornado|storm|blizzard)\b/i },
  { category: 'Natural disaster', hazard: 'Wildfire', words: /\b(wildfire|wildfires|bushfire|forest fire)\b/i },
  { category: 'Natural disaster', hazard: 'Extreme heat', words: /\b(heatwave|heat wave|extreme heat)\b/i },
  { category: 'Natural disaster', hazard: 'Drought', words: /\b(drought)\b/i },
  { category: 'Natural disaster', hazard: 'Volcano', words: /\b(volcano|eruption)\b/i },
  { category: 'Conflict & security', words: /\b(war|strike|strikes|airstrike|missile|drone|troops|military|ceasefire|attack|shelling|militants|army|killed|hostage|invasion|bombing|shooting)\b/i },
  { category: 'Humanitarian & displacement', words: /\b(refugee|refugees|displaced|migrants|asylum|famine|humanitarian|aid|evacuat\w*)\b/i },
  { category: 'Health', words: /\b(outbreak|virus|disease|vaccine|vaccination|cholera|measles|mpox|epidemic|pandemic|hospital|health|cancer|WHO)\b/i },
  { category: 'Climate & environment', words: /\b(climate|emissions|carbon|COP\d*|pollution|warming|biodiversity|deforestation|glacier)\b/i },
  { category: 'Food & economy', words: /\b(food|hunger|prices|inflation|economy|economic|tariff|tariffs|trade|recession|jobs|market|markets|wages)\b/i },
  { category: 'Rights & justice', words: /\b(court|trial|rights|protest|protesters|arrest|arrested|sentenced|police|journalist|crackdown|abuse)\b/i },
  { category: 'Technology & information', words: /\b(AI|artificial intelligence|cyber|hack|hackers|disinformation|misinformation|deepfake|social media|tech)\b/i },
  { category: 'Politics & governance', words: /\b(election|elections|vote|president|prime minister|parliament|minister|government|summit|talks|sanctions|policy)\b/i },
]

const HELP_BY_CATEGORY: Record<Category, HelpNeed[]> = {
  'Natural disaster': ['emergency', 'displacement', 'mental', 'verify'],
  'Conflict & security': ['conflict', 'displacement', 'mental', 'verify'],
  'Humanitarian & displacement': ['displacement', 'food', 'verify'],
  Health: ['health', 'verify'],
  'Climate & environment': ['climate', 'emergency', 'verify'],
  'Food & economy': ['food', 'mental', 'verify'],
  'Rights & justice': ['verify', 'mental'],
  'Technology & information': ['verify'],
  'Politics & governance': ['verify'],
}

function rawWords(text: string) {
  return text
    .replace(/[’']s\b/g, '')
    .split(/[^A-Za-z0-9-]+/)
    .map((w) => w.replace(/^-+|-+$/g, ''))
    .filter((w) => w.length >= 4 && !STOP.has(w.toLowerCase()) && !/^\d+$/.test(w))
}

function tokens(article: Article) {
  const words = rawWords(`${article.title} ${article.summary}`).map((w) => w.toLowerCase())
  const countries = detectCountries(`${article.title} ${article.summary}`).map((c) => `@${c}`)
  return new Set([...words, ...countries])
}

function properNounRatios(articles: Article[]) {
  const seen = new Map<string, { caps: number; total: number }>()
  for (const a of articles) {
    for (const sentence of `${a.title}. ${a.summary}`.split(/[.!?:]\s+/)) {
      rawWords(sentence).forEach((w, i) => {
        if (i === 0) return
        const key = w.toLowerCase()
        const entry = seen.get(key) ?? { caps: 0, total: 0 }
        entry.total++
        if (/^[A-Z]/.test(w)) entry.caps++
        seen.set(key, entry)
      })
    }
  }
  return seen
}

const FIGURE = /\b(?:at least |more than |over |nearly |about |some )?\d[\d,.]*(?:\s?(?:million|billion|thousand|per cent|percent|%))?\s+(?:people|dead|killed|deaths|injured|missing|displaced|homes|children|civilians|soldiers|cases|evacuated|families|hectares|houses|buildings)\b/gi

function figures(article: Article) {
  return [...`${article.title}. ${article.summary}`.matchAll(FIGURE)].map((m) => m[0].toLowerCase().replace(/\s+/g, ' '))
}

function normaliseFigure(f: string) {
  const num = f.match(/\d[\d,.]*/)?.[0].replace(/,/g, '') ?? ''
  const noun = f.split(' ').at(-1) ?? ''
  const group = /dead|killed|deaths/.test(noun) ? 'killed' : noun
  return `${num} ${group}`
}

type Cluster = { articles: Article[]; terms: Map<string, number> }

export function detectIssues(articles: Article[], limit = 10): DailyIssue[] {
  const docs = articles.map((a) => ({ article: a, terms: tokens(a) }))
  const df = new Map<string, number>()
  for (const d of docs) for (const t of d.terms) df.set(t, (df.get(t) ?? 0) + 1)
  const n = docs.length || 1
  const idf = (t: string) => Math.log(n / (df.get(t) ?? 1))
  const maxDf = Math.max(4, n * 0.12)
  const ratios = properNounRatios(articles)
  const isAnchor = (t: string) => {
    if (t.startsWith('@')) return true
    const r = ratios.get(t)
    return !!r && r.total >= 2 && r.caps / r.total >= 0.7
  }

  const clusters: Cluster[] = []
  const ordered = [...docs].sort((a, b) => b.article.publishedAt.localeCompare(a.article.publishedAt))

  for (const doc of ordered) {
    const useful = [...doc.terms].filter((t) => (df.get(t) ?? 0) >= 2 && (df.get(t) ?? 0) <= maxDf)
    let best: Cluster | undefined
    let bestScore = 0
    for (const c of clusters) {
      const size = c.articles.length
      let score = 0
      let shared = 0
      let anchors = 0
      for (const t of useful) {
        const count = c.terms.get(t) ?? 0
        if (count === 0 || count / size < 0.25) continue
        const weight = Math.min(1, (count / size) * 2)
        score += idf(t) * weight * (isAnchor(t) ? 1.5 : 1)
        shared++
        if (isAnchor(t) && !t.startsWith('@')) anchors++
      }
      if (shared >= 2 && anchors >= 1 && score > bestScore) {
        best = c
        bestScore = score
      }
    }
    if (best && bestScore >= 8) {
      best.articles.push(doc.article)
      for (const t of useful) best.terms.set(t, (best.terms.get(t) ?? 0) + 1)
    } else {
      clusters.push({ articles: [doc.article], terms: new Map(useful.map((t) => [t, 1])) })
    }
  }

  return clusters
    .map((c) => toIssue(prune(c, isAnchor)))
    .filter((i): i is DailyIssue => i !== null)
    .sort(
      (a, b) =>
        b.sourceIds.length - a.sourceIds.length || b.regions.length - a.regions.length || b.articleCount - a.articleCount,
    )
    .slice(0, limit)
}

function prune(c: Cluster, isAnchor: (t: string) => boolean): Cluster {
  const size = c.articles.length
  if (size < 3) return c
  const core = new Set([...c.terms.entries()].filter(([, count]) => count >= Math.max(2, size / 3)).map(([t]) => t))
  const isCountryWord = (t: string) => detectCountries(t.charAt(0).toUpperCase() + t.slice(1)).length > 0
  const kept = c.articles.filter((a) => {
    const shared = [...tokens(a)].filter((t) => core.has(t) && !t.startsWith('@'))
    const namedAnchor = shared.some((t) => isAnchor(t) && !isCountryWord(t))
    return shared.length >= 3 || (shared.length >= 2 && namedAnchor)
  })
  const terms = new Map<string, number>()
  for (const a of kept) for (const t of tokens(a)) if (c.terms.has(t)) terms.set(t, (terms.get(t) ?? 0) + 1)
  return { articles: kept, terms }
}

function toIssue(c: Cluster): DailyIssue | null {
  if (c.articles.length === 0) return null
  const sourceIds = [...new Set(c.articles.map((a) => a.sourceId))]
  const regions = [...new Set(sourceIds.map((id) => sourceById.get(id)?.region).filter(Boolean))] as string[]
  if (sourceIds.length < MIN_SOURCES || regions.length < MIN_REGIONS) return null

  const size = c.articles.length
  const core = [...c.terms.entries()].filter(([, count]) => count >= Math.max(2, size / 3)).map(([t]) => t)
  const coreSet = new Set(core)

  const representativeness = (a: Article) => [...tokens(a)].filter((t) => coreSet.has(t)).length
  const takes: SourceTake[] = sourceIds.map((id) => {
    const best = c.articles.filter((a) => a.sourceId === id).sort((a, b) => representativeness(b) - representativeness(a))[0]
    return { sourceId: id, title: best.title, summary: best.summary, url: best.url, publishedAt: best.publishedAt }
  })
  const headlineTake = [...takes].sort((a, b) => representativeness(b as Article) - representativeness(a as Article))[0]

  const allText = c.articles.map((a) => `${a.title} ${a.summary}`).join(' \n ')
  const rule =
    CATEGORY_RULES.find((r) => r.hazard && (allText.match(new RegExp(r.words, 'gi'))?.length ?? 0) >= 2) ??
    [...CATEGORY_RULES]
      .filter((r) => !r.hazard)
      .map((r) => ({ r, hits: allText.match(new RegExp(r.words, 'gi'))?.length ?? 0 }))
      .sort((a, b) => b.hits - a.hits)[0]?.r
  const category = rule?.category ?? 'Politics & governance'

  const countryCounts = new Map<string, number>()
  for (const a of c.articles) for (const code of detectCountries(`${a.title} ${a.summary}`)) countryCounts.set(code, (countryCounts.get(code) ?? 0) + 1)
  const countries = [...countryCounts.entries()]
    .filter(([, count]) => count >= Math.max(1, size / 4))
    .sort((a, b) => b[1] - a[1])
    .slice(0, 4)
    .map(([code]) => code)

  const figureSources = new Map<string, { figure: string; sources: Set<string> }>()
  for (const a of c.articles) {
    for (const f of figures(a)) {
      const key = normaliseFigure(f)
      const entry = figureSources.get(key) ?? { figure: f, sources: new Set<string>() }
      entry.sources.add(a.sourceId)
      figureSources.set(key, entry)
    }
  }
  const agreedFigures = [...figureSources.values()]
    .filter((f) => f.sources.size >= 2)
    .map((f) => ({ figure: f.figure, sourceIds: [...f.sources] }))
    .slice(0, 4)
  const singleSourceFigures = [...figureSources.values()]
    .filter((f) => f.sources.size === 1)
    .map((f) => ({ figure: f.figure, sourceId: [...f.sources][0] }))
    .slice(0, 4)

  const keyTerms = core
    .filter((t) => !t.startsWith('@'))
    .sort((a, b) => (c.terms.get(b) ?? 0) - (c.terms.get(a) ?? 0))
    .slice(0, 5)

  const id = `${(keyTerms.slice(0, 3).join('-') || 'issue').replace(/[^a-z0-9-]/g, '')}-${countries[0]?.toLowerCase() ?? 'world'}`

  return {
    id,
    headline: headlineTake.title,
    keyTerms,
    category,
    hazard: rule?.hazard,
    countries,
    sourceIds,
    regions,
    articleCount: size,
    takes,
    agreedFigures,
    singleSourceFigures,
    helpNeeds: HELP_BY_CATEGORY[category],
  }
}
