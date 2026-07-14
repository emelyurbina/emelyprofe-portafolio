import type { PermissionStatus, PrivacyClass, Treatment } from './content';

export const IMAGE_PURPOSES = ['cover', 'gallery', 'evidence', 'decorative'] as const;
export const IMAGE_FORMATS = ['avif', 'webp', 'jpg', 'jpeg', 'png', 'svg'] as const;

export type ImagePurpose = (typeof IMAGE_PURPOSES)[number];
export type ImageFormat = (typeof IMAGE_FORMATS)[number];

export interface ImageAsset {
  id: string;
  src: string;
  projectSlug: string;
  purpose: ImagePurpose;
  alt: string;
  caption: string;
  creditId?: string;
  creditNotRequired?: boolean;
  yearLabel?: string;
  width: number;
  height: number;
  aspectRatio: number;
  formats: ImageFormat[];
  svgSanitized?: boolean;
  sizes: string;
  loading: 'eager' | 'lazy';
  fetchPriority?: 'high' | 'low' | 'auto';
  privacyClass: PrivacyClass;
  treatment: Treatment;
  treatmentApplied: boolean;
  treatmentApproved: boolean;
  permissionStatus: PermissionStatus;
  metadataStripped: boolean;
  publicationApproved: boolean;
  sourceRefs: string[];
  permissionRef?: string;
  reviewedAt: string;
}

export interface PublicImageData<Source = string> {
  src: Source;
  purpose: ImagePurpose;
  alt: string;
  caption: string;
  credit?: string;
  yearLabel?: string;
  width: number;
  height: number;
  aspectRatio: number;
  formats: ImageFormat[];
  sizes: string;
  loading?: 'eager' | 'lazy';
  fetchPriority?: 'high' | 'low' | 'auto';
  decorative: boolean;
}
