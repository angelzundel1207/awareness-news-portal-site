export type Region = 'Europe' | 'Americas' | 'Asia-Pacific' | 'Middle East & Africa'

export type NewsSource = {
  id: string
  name: string
  country: string
  region: Region
  kind: 'Public broadcaster' | 'Independent newspaper' | 'International broadcaster'
  ownership: string
  why: string
  homepage: string
  feed: string
}

export const NEWS_SOURCES: NewsSource[] = [
  {
    id: 'bbc',
    name: 'BBC News',
    country: 'United Kingdom',
    region: 'Europe',
    kind: 'Public broadcaster',
    ownership: 'Public corporation funded by the licence fee, governed by a Royal Charter that requires impartiality.',
    why: 'Legally bound to due impartiality, overseen by an independent regulator (Ofcom), with a public corrections and complaints process.',
    homepage: 'https://www.bbc.com/news/world',
    feed: 'https://feeds.bbci.co.uk/news/world/rss.xml',
  },
  {
    id: 'dw',
    name: 'Deutsche Welle',
    country: 'Germany',
    region: 'Europe',
    kind: 'Public broadcaster',
    ownership: 'Public international broadcaster; editorial independence is protected by German federal law (DW Act).',
    why: 'Statutory editorial independence and a published code of conduct; broadcasts in 30+ languages with wide regional coverage.',
    homepage: 'https://www.dw.com/en/world/s-1429',
    feed: 'https://rss.dw.com/rdf/rss-en-world',
  },
  {
    id: 'france24',
    name: 'France 24',
    country: 'France',
    region: 'Europe',
    kind: 'Public broadcaster',
    ownership: 'Part of France Médias Monde, a public company with editorial independence overseen by the regulator Arcom.',
    why: 'Strong coverage of Africa and the Francophone world, with a regulator-enforced independence charter.',
    homepage: 'https://www.france24.com/en/',
    feed: 'https://www.france24.com/en/rss',
  },
  {
    id: 'irishtimes',
    name: 'The Irish Times',
    country: 'Ireland',
    region: 'Europe',
    kind: 'Independent newspaper',
    ownership: 'Owned by The Irish Times Trust, which exists to keep the paper independent of party, commercial or sectional interests.',
    why: 'Trust ownership protects it from owner influence; it follows a press council code of practice and publishes corrections.',
    homepage: 'https://www.irishtimes.com/world/',
    feed: 'https://www.irishtimes.com/arc/outboundfeeds/feed-world/?outputType=xml',
  },
  {
    id: 'npr',
    name: 'NPR',
    country: 'United States',
    region: 'Americas',
    kind: 'Public broadcaster',
    ownership: 'Independent non-profit funded mainly by member stations, sponsors and donors.',
    why: 'A non-profit newsroom with a public ethics handbook and an independent public editor.',
    homepage: 'https://www.npr.org/sections/world/',
    feed: 'https://feeds.npr.org/1004/rss.xml',
  },
  {
    id: 'pbs',
    name: 'PBS News',
    country: 'United States',
    region: 'Americas',
    kind: 'Public broadcaster',
    ownership: 'Produced by non-profit WETA for the US Public Broadcasting Service.',
    why: 'A non-profit public-service newsroom with published editorial standards and a public ombudsman.',
    homepage: 'https://www.pbs.org/newshour/world',
    feed: 'https://www.pbs.org/newshour/feeds/rss/world',
  },
  {
    id: 'abc-au',
    name: 'ABC News (Australia)',
    country: 'Australia',
    region: 'Asia-Pacific',
    kind: 'Public broadcaster',
    ownership: 'Public broadcaster whose independence and impartiality duties are set out in the ABC Act 1983.',
    why: 'Bound by statute to be accurate and impartial, with an independent audiences and complaints unit.',
    homepage: 'https://www.abc.net.au/news/world',
    feed: 'https://www.abc.net.au/news/feed/2942460/rss.xml',
  },
  {
    id: 'sbs',
    name: 'SBS News',
    country: 'Australia',
    region: 'Asia-Pacific',
    kind: 'Public broadcaster',
    ownership: 'Public broadcaster with a statutory charter (SBS Act 1991) and published codes of practice.',
    why: 'A multicultural public-service remit that brings strong coverage of the Asia-Pacific region.',
    homepage: 'https://www.sbs.com.au/news/topic/world',
    feed: 'https://www.sbs.com.au/news/topic/world/feed',
  },
  {
    id: 'cna',
    name: 'CNA',
    country: 'Singapore',
    region: 'Asia-Pacific',
    kind: 'International broadcaster',
    ownership: 'Operated by Mediacorp, which is owned by the Singapore state investment company Temasek.',
    why: 'Wide on-the-ground coverage of South-East and East Asia. Because it is state-linked, it never puts an issue on the map by itself.',
    homepage: 'https://www.channelnewsasia.com/world',
    feed: 'https://www.channelnewsasia.com/api/v1/rss-outbound-feed?_format=xml&category=6311',
  },
  {
    id: 'japantimes',
    name: 'The Japan Times',
    country: 'Japan',
    region: 'Asia-Pacific',
    kind: 'Independent newspaper',
    ownership: "Privately owned; Japan's oldest English-language daily.",
    why: 'An independent English-language view from East Asia.',
    homepage: 'https://www.japantimes.co.jp/',
    feed: 'https://www.japantimes.co.jp/feed/',
  },
  {
    id: 'aljazeera',
    name: 'Al Jazeera English',
    country: 'Qatar',
    region: 'Middle East & Africa',
    kind: 'International broadcaster',
    ownership: 'Funded by the State of Qatar.',
    why: 'One of the few English-language newsrooms with deep coverage of the Middle East and Africa. Because it is state-funded, it never puts an issue on the map by itself.',
    homepage: 'https://www.aljazeera.com/news/',
    feed: 'https://www.aljazeera.com/xml/rss/all.xml',
  },
]

export const EXCLUDED_SOURCES = [
  {
    name: 'Associated Press, Reuters, AFP',
    reason:
      'The three global wire services are among the most neutral sources in the world, but they no longer publish open feeds. Most outlets above republish their wire copy, so their reporting still reaches the map. They can be added directly with a paid licence.',
  },
  {
    name: 'Partisan and opinion-led outlets',
    reason:
      'Outlets known mainly for commentary, or that a single owner can steer editorially, are left out of the selection in favour of outlets with legal or trust-based independence rules.',
  },
]

export const sourceById = new Map(NEWS_SOURCES.map((s) => [s.id, s]))

export const MIN_SOURCES = 3
export const MIN_REGIONS = 2
