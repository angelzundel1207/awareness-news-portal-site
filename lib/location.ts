import { cookies, headers } from 'next/headers'
import { isCountryCode } from '@/lib/news/countries'

export const COUNTRY_COOKIE = 'cs_country'

export type UserLocation = { country: string | null; city: string | null; source: 'chosen' | 'detected' | null }

export async function getUserLocation(): Promise<UserLocation> {
  const chosen = (await cookies()).get(COUNTRY_COOKIE)?.value?.toUpperCase()
  if (chosen && isCountryCode(chosen)) return { country: chosen, city: null, source: 'chosen' }

  const h = await headers()
  const detected = h.get('x-vercel-ip-country')?.toUpperCase()
  if (detected && isCountryCode(detected)) {
    const rawCity = h.get('x-vercel-ip-city')
    let city: string | null = null
    try {
      city = rawCity ? decodeURIComponent(rawCity) : null
    } catch {
      city = null
    }
    return { country: detected, city, source: 'detected' }
  }
  return { country: null, city: null, source: null }
}
