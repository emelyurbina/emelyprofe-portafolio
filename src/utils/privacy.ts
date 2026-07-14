import type { ImageAsset } from '../types/media';
import { imageAssetSchema } from '../schemas/media';

export const FORBIDDEN_EXTENSIONS = ['.heic', '.heif', '.pdf', '.doc', '.docx', '.xml'] as const;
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

export function hasForbiddenExtension(path: string): boolean {
  const normalized = path.toLowerCase();
  return FORBIDDEN_EXTENSIONS.some((extension) => normalized.endsWith(extension));
}

export function hasForbiddenDirectory(path: string): boolean {
  const segments = path.toLowerCase().split(/[\\/]+/);
  return FORBIDDEN_DIRECTORIES.some((directory) => segments.includes(directory));
}

export function validateImageForPublication(image: ImageAsset): string[] {
  const result = imageAssetSchema.safeParse(image);
  if (result.success) return [];
  return result.error.issues.map((issue) => issue.message);
}

export function assertImageForPublication(image: ImageAsset): void {
  const errors = validateImageForPublication(image);
  if (errors.length > 0) throw new Error(errors.join(' '));
}
