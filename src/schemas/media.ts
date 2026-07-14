import { z } from 'astro/zod';
import { IMAGE_FORMATS, IMAGE_PURPOSES } from '../types/media';
import { opaqueRefSchema, permissionStatusSchema, privacyClassSchema, treatmentSchema } from './common';

const prohibitedAssetPattern = /(^|[/\\])(original|originals|raw|private|privado|evidencias|certificados|documentos|revisar)([/\\]|$)|\.(heic|heif|pdf|doc|docx|xml|zip|rar|7z|psd|ai|indd|pages|key|numbers)$/i;
const riskyFilenamePattern = /(^|[-_.])(original|raw|sin-editar|sin_editar|certificado|documento|rut|estudiante|alumno|alumna)([-_.]|$)/i;
const approvedAssetPattern = /^src[/\\]assets[/\\]images[/\\]approved[/\\].+\.(avif|webp|jpe?g|png|svg)$/i;

export const imageAssetSchema = z
  .object({
    id: opaqueRefSchema,
    src: z
      .string()
      .trim()
      .min(1)
      .refine((value) => !prohibitedAssetPattern.test(value), {
        message: 'La ruta usa una carpeta o extensión prohibida.',
      })
      .refine((value) => !riskyFilenamePattern.test(value.split(/[/\\]/).at(-1) ?? ''), {
        message: 'El nombre del archivo contiene un término riesgoso.',
      })
      .refine((value) => approvedAssetPattern.test(value), {
        message: 'La imagen debe estar en src/assets/images/approved y usar un formato público permitido.',
      }),
    projectSlug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
    purpose: z.enum(IMAGE_PURPOSES),
    alt: z.string(),
    caption: z.string(),
    creditId: opaqueRefSchema.optional(),
    creditNotRequired: z.boolean().optional(),
    yearLabel: z.string().trim().min(1).optional(),
    width: z.number().int().positive(),
    height: z.number().int().positive(),
    aspectRatio: z.number().positive(),
    formats: z.array(z.enum(IMAGE_FORMATS)).min(1),
    svgSanitized: z.boolean().optional(),
    sizes: z.string().trim().min(1),
    loading: z.enum(['eager', 'lazy']),
    fetchPriority: z.enum(['high', 'low', 'auto']).optional(),
    privacyClass: privacyClassSchema,
    treatment: treatmentSchema,
    treatmentApplied: z.boolean(),
    treatmentApproved: z.boolean(),
    permissionStatus: permissionStatusSchema,
    metadataStripped: z.boolean(),
    publicationApproved: z.boolean(),
    sourceRefs: z.array(opaqueRefSchema).min(1),
    permissionRef: opaqueRefSchema.optional(),
    reviewedAt: z.iso.datetime({ offset: true }),
  })
  .strict()
  .superRefine((value, context) => {
    const issue = (message: string) => context.addIssue({ code: 'custom', message });
    if (value.privacyClass === 'T5') issue('Las imágenes T5 están bloqueadas siempre.');
    if (!value.metadataStripped) issue('Toda imagen requiere metadataStripped=true.');
    if (!value.publicationApproved) issue('Toda imagen requiere publicationApproved=true.');
    if (value.permissionStatus === 'pending' || value.permissionStatus === 'rejected') {
      issue('Una imagen publicable no puede tener permiso pendiente o rechazado.');
    }
    if (value.privacyClass === 'T2' && (
      value.treatment === 'none' || !value.treatmentApplied || !value.treatmentApproved
    )) {
      issue('Una imagen T2 requiere tratamiento aplicado y aprobado.');
    }
    if (value.privacyClass === 'T3' || value.privacyClass === 'T4') {
      if (value.treatment === 'none' || !value.treatmentApplied || !value.treatmentApproved) {
        issue('Una imagen T3/T4 requiere tratamiento aplicado y aprobado.');
      }
      if (value.permissionStatus !== 'approved') issue('Una imagen T3/T4 requiere permiso aprobado.');
    }
    if (value.purpose === 'decorative') {
      if (value.alt !== '') issue('Una imagen decorativa debe tener alt vacío.');
    } else {
      if (!value.alt.trim()) issue('Una imagen informativa requiere alt.');
      if (!value.caption.trim()) issue('Una imagen informativa requiere pie.');
      if (!value.creditId && !value.creditNotRequired) {
        issue('Una imagen informativa requiere crédito o creditNotRequired=true.');
      }
    }
    if ((value.src.toLowerCase().endsWith('.svg') || value.formats.includes('svg')) && !value.svgSanitized) {
      issue('Todo SVG requiere svgSanitized=true.');
    }
    if (value.fetchPriority === 'high' && (value.purpose !== 'cover' || value.loading !== 'eager')) {
      issue('La prioridad alta se reserva a portadas autorizadas con carga eager.');
    }
  });
