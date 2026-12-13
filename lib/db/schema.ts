import { date, jsonb, pgTable, serial, text, timestamp } from 'drizzle-orm/pg-core'

export const newsEditions = pgTable('news_editions', {
  id: serial('id').primaryKey(),
  editionDate: date('edition_date').notNull(),
  generatedAt: timestamp('generated_at', { withTimezone: true }).notNull().defaultNow(),
  payload: jsonb('payload').notNull(),
})

export const submissions = pgTable('submissions', {
  id: serial('id').primaryKey(),
  kind: text('kind', { enum: ['counter_source', 'new_issue', 'resource'] }).notNull(),
  target: text('target'),
  title: text('title').notNull(),
  url: text('url'),
  details: text('details').notNull(),
  submitterName: text('submitter_name'),
  submitterEmail: text('submitter_email'),
  status: text('status', { enum: ['pending', 'approved', 'rejected'] }).notNull().default('pending'),
  reviewerNote: text('reviewer_note'),
  ipHash: text('ip_hash').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  reviewedAt: timestamp('reviewed_at', { withTimezone: true }),
})
