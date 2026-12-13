import countries from 'i18n-iso-countries'
import en from 'i18n-iso-countries/langs/en.json'

countries.registerLocale(en)

const DEMONYMS: Record<string, string[]> = {
  US: ['American', 'Washington'],
  GB: ['British', 'London', 'England', 'Scotland', 'Wales'],
  UA: ['Ukrainian', 'Kyiv'],
  RU: ['Russian', 'Moscow', 'Kremlin'],
  IL: ['Israeli'],
  PS: ['Palestinian', 'Gaza', 'West Bank'],
  CN: ['Chinese', 'Beijing'],
  IN: ['Indian', 'Delhi'],
  PK: ['Pakistani'],
  IR: ['Iranian', 'Tehran'],
  SY: ['Syrian', 'Damascus'],
  LB: ['Lebanese', 'Beirut'],
  SD: ['Sudanese', 'Khartoum'],
  SS: ['South Sudanese'],
  AF: ['Afghan', 'Kabul', 'Taliban'],
  FR: ['French', 'Paris'],
  DE: ['German', 'Berlin'],
  JP: ['Japanese', 'Tokyo'],
  KR: ['South Korean', 'Seoul'],
  KP: ['North Korean', 'Pyongyang'],
  TW: ['Taiwanese', 'Taipei'],
  BR: ['Brazilian'],
  MX: ['Mexican'],
  CA: ['Canadian', 'Ottawa'],
  AU: ['Australian', 'Canberra'],
  NZ: ['New Zealand'],
  PH: ['Filipino', 'Philippine', 'Manila'],
  ID: ['Indonesian', 'Jakarta'],
  NG: ['Nigerian'],
  KE: ['Kenyan', 'Nairobi'],
  ZA: ['South African'],
  ET: ['Ethiopian'],
  CD: ['Congolese', 'DR Congo', 'DRC'],
  VE: ['Venezuelan', 'Caracas'],
  CO: ['Colombian'],
  AR: ['Argentine', 'Argentinian'],
  TR: ['Turkish', 'Turkiye', 'Ankara'],
  EG: ['Egyptian', 'Cairo'],
  SA: ['Saudi'],
  YE: ['Yemeni', 'Houthi'],
  HT: ['Haitian'],
  MM: ['Myanmar', 'Burmese'],
  BD: ['Bangladeshi', 'Dhaka'],
  IT: ['Italian', 'Rome'],
  ES: ['Spanish', 'Madrid'],
  PL: ['Polish', 'Warsaw'],
}

const AMBIGUOUS = new Set(['US', 'UK', 'Congo', 'Georgia', 'Jersey', 'Chad', 'Niger', 'Guinea', 'Turkey', 'Jordan'])

type Matcher = { code: string; re: RegExp }

const matchers: Matcher[] = Object.entries(countries.getNames('en', { select: 'all' })).flatMap(([code, names]) => {
  const terms = [...names, ...(DEMONYMS[code] ?? [])].filter((t) => t.length > 3 && !AMBIGUOUS.has(t) && !t.includes(','))
  if (code === 'GB') terms.push('UK')
  if (code === 'US') terms.push('U.S.')
  return terms.map((t) => ({
    code,
    re: new RegExp(`(^|[^A-Za-z])${t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![A-Za-z])`),
  }))
})

export function detectCountries(text: string) {
  const found = new Set<string>()
  for (const m of matchers) if (m.re.test(text)) found.add(m.code)
  return [...found]
}

export function countryName(code: string) {
  return countries.getName(code, 'en', { select: 'alias' }) ?? countries.getName(code, 'en') ?? code
}

export function toAlpha3(code: string) {
  return countries.alpha2ToAlpha3(code)
}

export function isCountryCode(code: string) {
  return countries.isValid(code)
}

export function allCountries() {
  return Object.entries(countries.getNames('en', { select: 'alias' }))
    .map(([code, name]) => ({ code, name }))
    .sort((a, b) => a.name.localeCompare(b.name))
}
