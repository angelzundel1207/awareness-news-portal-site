'use server'

import { cookies } from 'next/headers'
import { revalidatePath } from 'next/cache'
import { COUNTRY_COOKIE } from '@/lib/location'
import { isCountryCode } from '@/lib/news/countries'

export async function setCountry(formData: FormData) {
  const raw = String(formData.get('country') ?? '').toUpperCase()
  const store = await cookies()
  if (raw === 'AUTO') {
    store.delete(COUNTRY_COOKIE)
  } else if (/^[A-Z]{2}$/.test(raw) && isCountryCode(raw)) {
    store.set(COUNTRY_COOKIE, raw, { maxAge: 60 * 60 * 24 * 365, sameSite: 'lax', secure: true, httpOnly: true, path: '/' })
  } else {
    return
  }
  revalidatePath('/')
}
