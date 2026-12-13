import type { Category, DailyIssue, HelpNeed } from '@/lib/news/cluster'
import { countryName, toAlpha3 } from '@/lib/news/countries'

export type HelpLink = {
  label: string
  description: string
  url: string
  scope: 'Near you' | 'Where it is happening' | 'Worldwide'
}

const EU_112 = 'AT BE BG HR CY CZ DK EE FI FR DE GR HU IE IT LV LT LU MT NL PL PT RO SK SI ES SE'.split(' ')

const EMERGENCY: Record<string, string> = {
  US: '911',
  CA: '911',
  MX: '911',
  PH: '911',
  AR: '911',
  GB: '999 or 112',
  AU: '000',
  NZ: '111',
  IN: '112',
  JP: '119 (fire and ambulance), 110 (police)',
  KR: '119 (fire and ambulance), 112 (police)',
  CN: '120 (ambulance), 119 (fire), 110 (police)',
  SG: '995 (ambulance and fire), 999 (police)',
  ZA: '112 from a mobile, 10177 (ambulance)',
  BR: '192 (ambulance), 193 (fire), 190 (police)',
  ...Object.fromEntries(EU_112.map((c) => [c, '112'])),
}

const RED_CROSS: Record<string, { name: string; url: string }> = {
  US: { name: 'American Red Cross', url: 'https://www.redcross.org/' },
  GB: { name: 'British Red Cross', url: 'https://www.redcross.org.uk/' },
  CA: { name: 'Canadian Red Cross', url: 'https://www.redcross.ca/' },
  AU: { name: 'Australian Red Cross', url: 'https://www.redcross.org.au/' },
  NZ: { name: 'New Zealand Red Cross', url: 'https://www.redcross.org.nz/' },
  IE: { name: 'Irish Red Cross', url: 'https://www.redcross.ie/' },
  DE: { name: 'German Red Cross (DRK)', url: 'https://www.drk.de/' },
  FR: { name: 'French Red Cross', url: 'https://www.croix-rouge.fr/' },
  IT: { name: 'Italian Red Cross', url: 'https://cri.it/' },
  ES: { name: 'Spanish Red Cross', url: 'https://www2.cruzroja.es/' },
  JP: { name: 'Japanese Red Cross Society', url: 'https://www.jrc.or.jp/english/' },
  IN: { name: 'Indian Red Cross Society', url: 'https://www.indianredcross.org/' },
  PH: { name: 'Philippine Red Cross', url: 'https://redcross.org.ph/' },
  ZA: { name: 'South African Red Cross', url: 'https://redcross.org.za/' },
  KE: { name: 'Kenya Red Cross', url: 'https://www.redcross.or.ke/' },
  NG: { name: 'Nigerian Red Cross', url: 'https://www.redcrossnigeria.org/' },
  MX: { name: 'Mexican Red Cross', url: 'https://www.cruzrojamexicana.org.mx/' },
  BR: { name: 'Brazilian Red Cross', url: 'https://www.cruzvermelha.org.br/' },
  SG: { name: 'Singapore Red Cross', url: 'https://www.redcross.sg/' },
  RS: { name: 'Red Cross of Serbia', url: 'https://www.redcross.org.rs/' },
  UA: { name: 'Ukrainian Red Cross', url: 'https://redcross.ua/en/' },
  IL: { name: 'Magen David Adom', url: 'https://www.mdais.org/en' },
  PS: { name: 'Palestine Red Crescent Society', url: 'https://www.palestinercs.org/en' },
  TR: { name: 'Turkish Red Crescent', url: 'https://www.kizilay.org.tr/' },
}

const PREPAREDNESS: Record<string, { name: string; url: string }> = {
  US: { name: 'Ready.gov', url: 'https://www.ready.gov/' },
  CA: { name: 'Get Prepared (Government of Canada)', url: 'https://www.getprepared.gc.ca/' },
  AU: { name: 'ABC Emergency', url: 'https://www.abc.net.au/emergency' },
  NZ: { name: 'Get Ready (NEMA)', url: 'https://getready.govt.nz/' },
  GB: { name: 'GOV.UK flood warnings', url: 'https://check-for-flooding.service.gov.uk/' },
  DE: { name: 'Federal Office of Civil Protection (BBK)', url: 'https://www.bbk.bund.de/' },
  IN: { name: 'National Disaster Management Authority', url: 'https://ndma.gov.in/' },
  PH: { name: 'NDRRMC', url: 'https://ndrrmc.gov.ph/' },
}

const FOOD: Record<string, { name: string; url: string }> = {
  US: { name: 'Feeding America food bank finder', url: 'https://www.feedingamerica.org/find-your-local-foodbank' },
  GB: { name: 'Trussell food bank finder', url: 'https://www.trussell.org.uk/emergency-food/find-a-food-bank' },
  CA: { name: 'Food Banks Canada', url: 'https://foodbankscanada.ca/' },
  AU: { name: 'Foodbank Australia', url: 'https://www.foodbank.org.au/' },
}

const VERIFY_TIPS: Record<Category, string> = {
  'Natural disaster':
    'Old photos and videos from earlier disasters often recirculate. Check the date and reverse-search images, and take evacuation orders only from official alerts.',
  'Conflict & security':
    'Casualty figures change and are often disputed, so note who is giving each number. Footage from other wars, or even video games, is regularly passed off as new.',
  'Humanitarian & displacement':
    'Fake donation pages appear within hours of a crisis. Give only through organisations you can verify independently.',
  Health: 'Be wary of miracle cures, or claims that do not name a health authority or a published study.',
  'Climate & environment': 'Look for the underlying study or dataset, not only the headline about it.',
  'Food & economy':
    'Headline figures often lack context. Check whether a number is monthly or yearly, and whether it is adjusted for inflation.',
  'Politics & governance': 'Quotes are often clipped. Find the full statement or transcript before you share.',
  'Rights & justice':
    'Early reports from protests, arrests and trials are often incomplete. Wait until more than one outlet confirms them.',
  'Technology & information': 'Screenshots are easy to fake. Find the original post or statement.',
}

export function verifyTip(category: Category) {
  return VERIFY_TIPS[category]
}

export function emergencyNumber(country: string | null) {
  return country ? EMERGENCY[country] : undefined
}

function nearYou(need: HelpNeed, country: string, affected: boolean): HelpLink[] {
  const name = countryName(country)
  const cc = country.toLowerCase()
  const links: HelpLink[] = []
  const rc = RED_CROSS[country]

  if (need === 'emergency' && affected) {
    const prep = PREPAREDNESS[country]
    if (prep) links.push({ label: prep.name, description: `Official alerts and safety advice in ${name}.`, url: prep.url, scope: 'Near you' })
    if (rc) links.push({ label: rc.name, description: 'Emergency shelter, relief and volunteering near you.', url: rc.url, scope: 'Near you' })
  }
  if (need === 'mental') {
    links.push({
      label: `Free helplines in ${name}`,
      description: 'Verified crisis and emotional support lines, many open around the clock.',
      url: `https://findahelpline.com/countries/${cc}`,
      scope: 'Near you',
    })
  }
  if (need === 'food') {
    const food = FOOD[country]
    links.push(
      food
        ? { label: food.name, description: `Find or support a food bank in ${name}.`, url: food.url, scope: 'Near you' }
        : { label: 'Global FoodBanking Network', description: `Find food banks operating in ${name}.`, url: 'https://www.foodbanking.org/', scope: 'Near you' },
    )
  }
  if ((need === 'displacement' || need === 'conflict') && rc && !affected) {
    links.push({ label: rc.name, description: `Volunteer locally or give to international appeals from ${name}.`, url: rc.url, scope: 'Near you' })
  }
  return links
}

function whereItsHappening(need: HelpNeed, country: string): HelpLink[] {
  const name = countryName(country)
  const a3 = toAlpha3(country)?.toLowerCase()
  const rc = RED_CROSS[country]
  const links: HelpLink[] = []
  if (need === 'emergency' || need === 'displacement' || need === 'conflict') {
    if (rc) links.push({ label: rc.name, description: `The national Red Cross or Red Crescent society working in ${name}.`, url: rc.url, scope: 'Where it is happening' })
    if (a3) links.push({ label: `ReliefWeb: ${name}`, description: 'Situation reports and the agencies responding, from the UN.', url: `https://reliefweb.int/country/${a3}`, scope: 'Where it is happening' })
  }
  return links
}

const WORLDWIDE: Partial<Record<HelpNeed, HelpLink>> = {
  emergency: { label: 'IFRC emergency appeals', description: 'Give to the Red Cross and Red Crescent response to active disasters.', url: 'https://www.ifrc.org/appeals', scope: 'Worldwide' },
  displacement: { label: 'UNHCR', description: 'Support refugees and displaced families, or find help if you are displaced.', url: 'https://www.unhcr.org/', scope: 'Worldwide' },
  conflict: { label: 'ICRC Restoring Family Links', description: 'Helps families separated by conflict and disaster to find each other.', url: 'https://familylinks.icrc.org/', scope: 'Worldwide' },
  health: { label: 'WHO health emergencies', description: 'Current guidance from the World Health Organization.', url: 'https://www.who.int/emergencies', scope: 'Worldwide' },
  climate: { label: 'ReliefWeb disasters', description: 'Track climate-related disasters and the response to them.', url: 'https://reliefweb.int/disasters', scope: 'Worldwide' },
  verify: { label: 'Find a verified fact-checker', description: 'Fact-checkers that follow the IFCN code of principles, by country.', url: 'https://ifcncodeofprinciples.poynter.org/signatories', scope: 'Worldwide' },
}

export function helpFor(issue: DailyIssue, userCountry: string | null) {
  const affected = !!userCountry && issue.countries.includes(userCountry)
  const links: HelpLink[] = []

  for (const need of issue.helpNeeds) {
    if (userCountry) links.push(...nearYou(need, userCountry, affected))
    if (!affected) for (const c of issue.countries.slice(0, 2)) links.push(...whereItsHappening(need, c))
    const world = WORLDWIDE[need]
    if (world) links.push(world)
  }

  const seen = new Set<string>()
  const unique = links.filter((l) => (seen.has(l.url) ? false : (seen.add(l.url), true)))
  const order = { 'Near you': 0, 'Where it is happening': 1, Worldwide: 2 }
  return {
    affected,
    emergency: affected ? emergencyNumber(userCountry) : undefined,
    links: unique.sort((a, b) => order[a.scope] - order[b.scope]).slice(0, 6),
  }
}
