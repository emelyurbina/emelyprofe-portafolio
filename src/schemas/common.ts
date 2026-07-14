import { z } from 'astro/zod';
import {
  CLAIM_STATUSES,
  EDITORIAL_STATUSES,
  EVIDENCE_TYPES,
  LINK_STATUSES,
  PERMISSION_STATUSES,
  PRIVACY_CLASSES,
  TREATMENTS,
} from '../types/content';

export const claimStatusSchema = z.enum(CLAIM_STATUSES);
export const editorialStatusSchema = z.enum(EDITORIAL_STATUSES);
export const privacyClassSchema = z.enum(PRIVACY_CLASSES);
export const treatmentSchema = z.enum(TREATMENTS);
export const permissionStatusSchema = z.enum(PERMISSION_STATUSES);
export const linkStatusSchema = z.enum(LINK_STATUSES);
export const evidenceTypeSchema = z.enum(EVIDENCE_TYPES);

export const opaqueRefSchema = z
  .string()
  .min(3)
  .regex(/^[A-Z][A-Z0-9-]+$/, 'La trazabilidad debe usar un ID opaco, sin rutas ni datos personales.');

export const isoDateSchema = z.iso.datetime({ offset: true });

export const internalTraceSchema = z
  .object({
    editorialStatus: editorialStatusSchema,
    claimStatus: claimStatusSchema.optional(),
    sourceRefs: z.array(opaqueRefSchema),
    permissionRef: opaqueRefSchema.optional(),
    reviewedByOwner: z.boolean(),
    reviewedAt: isoDateSchema.optional(),
    publicationApproved: z.boolean(),
  })
  .strict()
  .superRefine((value, context) => {
    if (value.editorialStatus !== 'published') return;
    if (!value.publicationApproved) {
      context.addIssue({ code: 'custom', message: 'El contenido published requiere publicationApproved=true.' });
    }
    if (!value.reviewedByOwner) {
      context.addIssue({ code: 'custom', message: 'El contenido published requiere reviewedByOwner=true.' });
    }
    if (!value.reviewedAt) {
      context.addIssue({ code: 'custom', message: 'El contenido published requiere reviewedAt.' });
    }
    if (value.claimStatus === 'pending') {
      context.addIssue({ code: 'custom', message: 'Un contenido pending no puede publicarse.' });
    }
  });

export const claimSchema = z
  .object({
    id: opaqueRefSchema,
    publicText: z.string().trim().min(1),
    status: claimStatusSchema,
    publicQualifier: z.string().trim().min(1).optional(),
    asOf: z.string().trim().min(1).optional(),
    sourceRefs: z.array(opaqueRefSchema).min(1),
    publicationApproved: z.boolean(),
  })
  .strict()
  .superRefine((value, context) => {
    if (value.status === 'pending' && value.publicationApproved) {
      context.addIssue({ code: 'custom', message: 'Una afirmación pending no puede aprobarse para publicación.' });
    }
    if (value.status === 'declared' && !value.publicQualifier) {
      context.addIssue({ code: 'custom', message: 'Una afirmación declared requiere publicQualifier.' });
    }
  });

export const seoMetaSchema = z
  .object({
    title: z.string().trim().min(1),
    description: z.string().trim().min(1),
    ogImage: z.string().trim().min(1).optional(),
    ogImageAlt: z.string().trim().min(1).optional(),
  })
  .strict();
