import { z } from 'zod'
import { defineCollection, defineConfig, fields } from 'v0-cms/config'

const status = z.enum(['draft', 'published']).default('published')

const sources = z
  .array(
    z.object({
      name: z.string().min(1),
      url: fields.url(),
    }),
  )
  .default([])

export default defineConfig({
  collections: {
    briefings: defineCollection({
      label: 'Daily briefings',
      body: false,
      schema: z.object({
        title: z.string().min(1),
        summary: fields.textarea(),
        whyItMatters: fields.textarea().optional(),
        category: z.enum([
          'Health',
          'Climate',
          'Democracy',
          'Technology',
          'Society',
          'World',
        ]),
        region: z.string().default('Global'),
        date: fields.date(),
        issue: fields.reference('issues').optional(),
        sources,
        status,
      }),
    }),
    factchecks: defineCollection({
      label: 'Viral fact checks',
      body: false,
      titleField: 'claim',
      schema: z.object({
        claim: z.string().min(1),
        verdict: z.enum(['False', 'Misleading', 'True', 'Unproven']),
        explanation: fields.textarea(),
        spreadOn: z.string().optional(),
        date: fields.date(),
        issue: fields.reference('issues').optional(),
        sources,
        status,
      }),
    }),
    issues: defineCollection({
      label: 'Critical issues',
      body: false,
      schema: z.object({
        title: z.string().min(1),
        summary: fields.textarea(),
        image: fields.image().optional(),
        imageAlt: z.string().optional(),
        keyFacts: z.array(z.string()).default([]),
        order: z.number().default(0),
        status,
      }),
    }),
    resources: defineCollection({
      label: 'Help & resources',
      body: false,
      titleField: 'name',
      schema: z.object({
        name: z.string().min(1),
        description: fields.textarea(),
        url: fields.url(),
        issue: fields.reference('issues'),
        scope: z.enum(['Global', 'Local']),
        region: z.string().optional(),
        action: z.enum(['Get help', 'Volunteer', 'Donate', 'Learn', 'Report']),
        status,
      }),
    }),
  },
})
