'use server'

import { createHash } from 'node:crypto'
import { headers } from 'next/headers'
import { and, eq, gt, sql } from 'drizzle-orm'
import { z } from 'zod'
import { db } from '@/lib/db'
import { submissions } from '@/lib/db/schema'

export type SubmitState = {
  status: 'idle' | 'success' | 'error'
  message?: string
  fieldErrors?: Partial<Record<'kind' | 'target' | 'title' | 'url' | 'details' | 'submitterEmail', string>>
}

const HOURLY_LIMIT = 5

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .transform((v) => (v === '' ? undefined : v))
    .optional()

const httpsUrl = z
  .string()
  .trim()
  .max(500)
  .url('Enter a full link, starting with https://')
  .refine((v) => /^https?:\/\//i.test(v), 'Links must start with http:// or https://')

const schema = z
  .object({
    kind: z.enum(['counter_source', 'new_issue', 'resource'], { message: 'Choose what you are submitting' }),
    target: optionalText(300),
    title: z.string().trim().min(3, 'Add a short title').max(200, 'Keep the title under 200 characters'),
    url: z
      .string()
      .trim()
      .transform((v) => (v === '' ? undefined : v))
      .pipe(httpsUrl.optional()),
    details: z
      .string()
      .trim()
      .min(20, 'Tell us a little more (at least 20 characters)')
      .max(3000, 'Keep details under 3000 characters'),
    submitterName: optionalText(100),
    submitterEmail: z
      .string()
      .trim()
      .max(200)
      .transform((v) => (v === '' ? undefined : v))
      .pipe(z.string().email('Enter a valid email or leave it blank').optional()),
  })
  .superRefine((data, ctx) => {
    if (data.kind !== 'new_issue' && !data.url) {
      ctx.addIssue({ code: 'custom', path: ['url'], message: 'A link to the source is required' })
    }
    if (data.kind === 'counter_source' && !data.target) {
      ctx.addIssue({ code: 'custom', path: ['target'], message: 'Choose which story you are challenging' })
    }
  })

export async function submitContribution(_prev: SubmitState, formData: FormData): Promise<SubmitState> {
  if (String(formData.get('website') ?? '') !== '') {
    return { status: 'success', message: 'Thanks — your submission is in the review queue.' }
  }

  const parsed = schema.safeParse({
    kind: formData.get('kind'),
    target: String(formData.get('target') ?? ''),
    title: String(formData.get('title') ?? ''),
    url: String(formData.get('url') ?? ''),
    details: String(formData.get('details') ?? ''),
    submitterName: String(formData.get('submitterName') ?? ''),
    submitterEmail: String(formData.get('submitterEmail') ?? ''),
  })

  if (!parsed.success) {
    const fieldErrors: SubmitState['fieldErrors'] = {}
    for (const issue of parsed.error.issues) {
      const key = issue.path[0] as keyof NonNullable<SubmitState['fieldErrors']>
      if (key && !fieldErrors[key]) fieldErrors[key] = issue.message
    }
    return { status: 'error', message: 'Please fix the highlighted fields.', fieldErrors }
  }

  const h = await headers()
  const ip = h.get('x-forwarded-for')?.split(',')[0]?.trim() || h.get('x-real-ip') || 'unknown'
  const ipHash = createHash('sha256').update(`civic-signal:${ip}`).digest('hex')

  try {
    const [{ count }] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(submissions)
      .where(and(eq(submissions.ipHash, ipHash), gt(submissions.createdAt, sql`now() - interval '1 hour'`)))

    if (count >= HOURLY_LIMIT) {
      return { status: 'error', message: 'You have sent several submissions recently. Please try again in an hour.' }
    }

    const { kind, target, title, url, details, submitterName, submitterEmail } = parsed.data
    await db.insert(submissions).values({
      kind,
      target: kind === 'counter_source' ? target : null,
      title,
      url: url ?? null,
      details,
      submitterName: submitterName ?? null,
      submitterEmail: submitterEmail ?? null,
      ipHash,
    })
  } catch (error) {
    console.error('Failed to save submission', error)
    return { status: 'error', message: 'We could not save your submission. Please try again shortly.' }
  }

  return {
    status: 'success',
    message: 'Thanks — your submission is in the review queue. Nothing is published until it has been checked.',
  }
}
