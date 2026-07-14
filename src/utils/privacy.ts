import type { ImageAsset, PublicImageData } from '../types/media';
import { imageAssetSchema } from '../schemas/media';

export const FORBIDDEN_EXTENSIONS = [
  '.heic', '.heif', '.pdf', '.doc', '.docx', '.xml', '.zip', '.rar', '.7z', '.psd', '.ai', '.indd',
  '.pages', '.key', '.numbers',
] as const;
export const ALLOWED_PUBLIC_IMAGE_EXTENSIONS = ['.avif', '.webp', '.jpg', '.jpeg', '.png', '.svg'] as const;
export const FORBIDDEN_DIRECTORIES = [
  'original',
  'originals',
  'raw',
  'private',
  'privado',
  'evidencias',
  'certificados',
  'documentos',
  'revisar',
] as const;
export const RISKY_FILENAME_TERMS = [
  'original',
  'raw',
  'sin-editar',
  'sin_editar',
  'certificado',
  'documento',
  'rut',
  'estudiante',
  'alumno',
  'alumna',
] as const;

const filenameStem = (filePath: string) => {
  const filename = filePath.toLowerCase().split(/[\\/]+/).at(-1) ?? '';
  return filename.replace(/\.[^.]+$/, '');
};

export function isForbiddenExtension(filePath: string): boolean {
  const normalized = filePath.toLowerCase();
  return FORBIDDEN_EXTENSIONS.some((extension) => normalized.endsWith(extension));
}

export function isAllowedPublicImageExtension(filePath: string): boolean {
  const normalized = filePath.toLowerCase();
  return ALLOWED_PUBLIC_IMAGE_EXTENSIONS.some((extension) => normalized.endsWith(extension));
}

export function isForbiddenDirectory(filePath: string): boolean {
  const segments = filePath.toLowerCase().split(/[\\/]+/);
  return FORBIDDEN_DIRECTORIES.some((directory) => segments.includes(directory));
}

export function hasRiskyFilename(filePath: string): boolean {
  const stem = filenameStem(filePath);
  return RISKY_FILENAME_TERMS.some((term) => {
    const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return new RegExp(`(^|[-_.])${escaped}([-_.]|$)`, 'i').test(stem);
  });
}

export function isInformativeImage(image: Pick<ImageAsset, 'purpose'>): boolean {
  return image.purpose !== 'decorative';
}

export function requiresTreatment(image: Pick<ImageAsset, 'privacyClass'>): boolean {
  return image.privacyClass === 'T2' || image.privacyClass === 'T3' || image.privacyClass === 'T4';
}

export function requiresPermission(image: Pick<ImageAsset, 'privacyClass'>): boolean {
  return image.privacyClass === 'T3' || image.privacyClass === 'T4';
}

export function validateImageForPublication(image: ImageAsset): string[] {
  const result = imageAssetSchema.safeParse(image);
  if (result.success) return [];
  return result.error.issues.map((issue) => issue.message);
}

export function assertImageIsPublishable(image: ImageAsset): void {
  const errors = validateImageForPublication(image);
  if (errors.length > 0) throw new Error(errors.join(' '));
}

export function sanitizePublicImageData(image: ImageAsset): PublicImageData {
  assertImageIsPublishable(image);
  return {
    src: image.src,
    purpose: image.purpose,
    alt: image.alt,
    caption: image.caption,
    yearLabel: image.yearLabel,
    width: image.width,
    height: image.height,
    aspectRatio: image.aspectRatio,
    formats: [...image.formats],
    sizes: image.sizes,
    loading: image.loading,
    fetchPriority: image.fetchPriority,
    decorative: image.purpose === 'decorative',
  };
}

// Alias conservados para no romper consumidores de fases anteriores.
export const hasForbiddenExtension = isForbiddenExtension;
export const hasForbiddenDirectory = isForbiddenDirectory;
export const assertImageForPublication = assertImageIsPublishable;
