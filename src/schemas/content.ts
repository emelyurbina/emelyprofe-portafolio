import { z } from 'astro/zod';
import {
  claimSchema,
  claimStatusSchema,
  evidenceTypeSchema,
  internalTraceSchema,
  linkStatusSchema,
  opaqueRefSchema,
  permissionStatusSchema,
  seoMetaSchema,
} from './common';

const slugSchema = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);

export const projectSchema = z.object({
  slug: slugSchema,
  title: z.string().trim().min(1),
  shortTitle: z.string().trim().min(1),
  eyebrow: z.string().trim().min(1),
  order: z.number().int().nonnegative(),
  summary: z.string().trim().min(1),
  problem: z.string().trim().min(1),
  role: z.string().trim().min(1),
  actions: z.array(z.string().trim().min(1)).min(1),
  skills: z.array(z.string().trim().min(1)).min(1),
  outcomes: z.array(claimSchema),
  yearLabel: z.string().trim().min(1),
  institution: claimSchema.optional(),
  audience: claimSchema.optional(),
  caseIds: z.array(opaqueRefSchema),
  galleryId: opaqueRefSchema.optional(),
  timelineId: opaqueRefSchema.optional(),
  statIds: z.array(opaqueRefSchema),
  externalLinkIds: z.array(opaqueRefSchema),
  coverImageId: opaqueRefSchema,
  seo: seoMetaSchema,
  internal: internalTraceSchema,
}).strict();

export const pedagogicalCaseSchema = z.object({
  id: opaqueRefSchema,
  anchor: slugSchema,
  projectSlug: slugSchema,
  order: z.number().int().nonnegative(),
  title: z.string().trim().min(1),
  shortTitle: z.string().trim().min(1),
  summary: z.string().trim().min(1),
  yearLabel: claimSchema,
  institution: claimSchema,
  courseOrAudience: claimSchema,
  problem: z.string().trim().min(1),
  role: z.string().trim().min(1),
  actions: z.array(z.string().trim().min(1)).min(1),
  results: z.array(claimSchema),
  skills: z.array(z.string().trim().min(1)).min(1),
  evidenceLinkIds: z.array(opaqueRefSchema),
  galleryId: opaqueRefSchema.optional(),
  statIds: z.array(opaqueRefSchema),
  ctaLabel: z.string().trim().min(1).optional(),
  ctaLinkId: opaqueRefSchema.optional(),
  internal: internalTraceSchema,
}).strict();

export const profileSchema = z.object({
  title: z.string().trim().min(1),
  summary: z.string().trim().min(1),
  internal: internalTraceSchema,
}).strict();

export const milestoneSchema = z.object({
  id: opaqueRefSchema,
  date: z.iso.date().optional(),
  dateLabel: z.string().trim().min(1).optional(),
  title: z.string().trim().min(1),
  summary: z.string().trim().min(1),
  category: z.string().trim().min(1),
  projectSlug: slugSchema.optional(),
  linkId: opaqueRefSchema.optional(),
  claimStatus: claimStatusSchema,
  sourceRefs: z.array(opaqueRefSchema).min(1),
  publicationApproved: z.boolean(),
}).strict().refine((value) => Boolean(value.date) !== Boolean(value.dateLabel), {
  message: 'Milestone requiere date o dateLabel, pero no ambos.',
});

export const credentialSchema = z.object({
  id: opaqueRefSchema,
  title: z.string().trim().min(1),
  institution: z.string().trim().min(1),
  year: z.string().trim().min(1),
  kind: z.string().trim().min(1),
  summary: z.string().trim().min(1),
  priority: z.number().int().nonnegative(),
  group: z.string().trim().min(1),
  publicEvidence: z.url().optional(),
  claimStatus: claimStatusSchema,
  sourceRefs: z.array(opaqueRefSchema).min(1),
  publicationApproved: z.boolean(),
}).strict();

export const recognitionSchema = z.object({
  id: opaqueRefSchema,
  title: z.string().trim().min(1),
  institution: z.string().trim().min(1).optional(),
  year: z.string().trim().min(1),
  summary: z.string().trim().min(1).optional(),
  imageId: opaqueRefSchema.optional(),
  officialNameConfirmed: z.boolean(),
  claimStatus: claimStatusSchema,
  sourceRefs: z.array(opaqueRefSchema).min(1),
  publicationApproved: z.boolean(),
}).strict();

export const externalLinkSchema = z.object({
  id: opaqueRefSchema,
  label: z.string().trim().min(1),
  url: z.union([z.url(), z.string().startsWith('mailto:')]),
  type: evidenceTypeSchema,
  description: z.string().trim().min(1).optional(),
  status: linkStatusSchema,
  verifiedAt: z.iso.datetime({ offset: true }).optional(),
  isPrimaryEvidence: z.boolean(),
  openInNewTab: z.boolean().default(false),
  sourceRefs: z.array(opaqueRefSchema).min(1),
  publicationApproved: z.boolean(),
}).strict();

export const creditSchema = z.object({
  id: opaqueRefSchema,
  displayName: z.string().trim().min(1),
  role: z.string().trim().min(1),
  url: z.url().optional(),
  usage: z.string().trim().min(1),
  consentStatus: permissionStatusSchema,
  sourceRef: opaqueRefSchema,
}).strict();

export const gallerySchema = z.object({
  id: opaqueRefSchema,
  title: z.string().trim().min(1).optional(),
  intro: z.string().trim().min(1).optional(),
  imageIds: z.array(opaqueRefSchema).min(2).max(4),
  layout: z.enum(['grid', 'featured', 'catalog']),
  maxItems: z.number().int().min(2).max(4),
}).strict();

export const statSchema = z.object({
  id: opaqueRefSchema,
  value: z.number(),
  prefix: z.string().optional(),
  suffix: z.string().optional(),
  unit: z.string().trim().min(1),
  context: z.string().trim().min(1),
  asOf: z.string().trim().min(1),
  precision: z.enum(['exact', 'approximate', 'range']),
  claimStatus: claimStatusSchema,
  publicQualifier: z.string().trim().min(1).optional(),
  sourceRefs: z.array(opaqueRefSchema).min(1),
  publicationApproved: z.boolean(),
}).strict().superRefine((value, context) => {
  if (value.precision !== 'exact' && !value.publicQualifier) {
    context.addIssue({ code: 'custom', message: 'Una cifra no exacta requiere publicQualifier.' });
  }
});
