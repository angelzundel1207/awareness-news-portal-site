import { pool } from '@/lib/db'
import { detectIssues, type DailyIssue } from './cluster'
import { fetchAllArticles, fetchDisasterAlerts, type DisasterAlert } from './ingest'
import { NEWS_SOURCES } from './sources'

export type Edition = {
  date: string
  generatedAt: string
  issues: DailyIssue[]
  alerts: DisasterAlert[]
  stats: { articles: number; sourcesOk: number; sourcesTotal: number; failed: string[] }
}

const STALE_AFTER_MS = 6 * 60 * 60 * 1000
const REFRESH_LOCK = 482_113

export async function buildEdition(): Promise<Edition> {
  const [{ articles, failed }, alerts] = await Promise.all([fetchAllArticles(), fetchDisasterAlerts()])
  const now = new Date()
  return {
    date: now.toISOString().slice(0, 10),
    generatedAt: now.toISOString(),
    issues: detectIssues(articles),
    alerts,
    stats: { articles: articles.length, sourcesOk: NEWS_SOURCES.length - failed.length, sourcesTotal: NEWS_SOURCES.length, failed },
  }
}

export async function refreshEdition() {
  const client = await pool.connect()
  try {
    const { rows } = await client.query<{ locked: boolean }>('select pg_try_advisory_lock($1) as locked', [REFRESH_LOCK])
    if (!rows[0]?.locked) return null
    try {
      const edition = await buildEdition()
      if (edition.issues.length === 0) return null
      await client.query('insert into news_editions (edition_date, generated_at, payload) values ($1, $2, $3)', [
        edition.date,
        edition.generatedAt,
        JSON.stringify(edition),
      ])
      return edition
    } finally {
      await client.query('select pg_advisory_unlock($1)', [REFRESH_LOCK])
    }
  } finally {
    client.release()
  }
}

export async function getLatestEdition(): Promise<Edition | null> {
  const { rows } = await pool.query<{ payload: Edition }>(
    'select payload from news_editions order by generated_at desc limit 1',
  )
  return rows[0]?.payload ?? null
}

export function isStale(edition: Edition | null) {
  return !edition || Date.now() - new Date(edition.generatedAt).getTime() > STALE_AFTER_MS
}
