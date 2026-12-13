import { refreshEdition } from '@/lib/news/edition'

export const maxDuration = 60

export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET
  if (!secret) return Response.json({ error: 'CRON_SECRET is not configured' }, { status: 500 })
  if (request.headers.get('authorization') !== `Bearer ${secret}`) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const edition = await refreshEdition()
  if (!edition) return Response.json({ ok: false, reason: 'Refresh already running or no issues detected' })
  return Response.json({ ok: true, generatedAt: edition.generatedAt, issues: edition.issues.length, stats: edition.stats })
}
