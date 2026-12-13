import { createCms } from 'v0-cms'
import config from '@/v0-cms.config'

export const cms = createCms({ config })

export async function getPublished<
  K extends 'briefings' | 'factchecks' | 'issues' | 'resources',
>(collection: K) {
  const entries = await cms.getEntries(collection)
  return entries.filter((entry) => entry.data.status === 'published')
}
