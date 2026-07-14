import type { SeoMeta } from './seo';

export const CLAIM_STATUSES = ['confirmed', 'declared', 'pending'] as const;
export const EDITORIAL_STATUSES = ['draft', 'review', 'approved', 'published'] as const;
export const PRIVACY_CLASSES = ['T1', 'T2', 'T3', 'T4', 'T5'] as const;
export const TREATMENTS = ['none', 'crop', 'blur', 'pixelate', 'graphic-cover'] as const;
export const PERMISSION_STATUSES = ['not-required', 'approved', 'pending', 'rejected'] as const;
export const LINK_STATUSES = ['verified', 'pending', 'broken', 'archived'] as const;
export const EVIDENCE_TYPES = [
  'publication', 'presentation', 'website', 'simulator', 'image', 'credential', 'event', 'product',
] as const;

export type ClaimStatus = (typeof CLAIM_STATUSES)[number];
export type EditorialStatus = (typeof EDITORIAL_STATUSES)[number];
export type PrivacyClass = (typeof PRIVACY_CLASSES)[number];
export type Treatment = (typeof TREATMENTS)[number];
export type PermissionStatus = (typeof PERMISSION_STATUSES)[number];
export type LinkStatus = (typeof LINK_STATUSES)[number];
export type EvidenceType = (typeof EVIDENCE_TYPES)[number];

export interface InternalTrace {
  editorialStatus: EditorialStatus;
  claimStatus?: ClaimStatus;
  sourceRefs: string[];
  permissionRef?: string;
  reviewedByOwner: boolean;
  reviewedAt?: string;
  publicationApproved: boolean;
}

export interface Claim {
  id: string;
  publicText: string;
  status: ClaimStatus;
  publicQualifier?: string;
  asOf?: string;
  sourceRefs: string[];
  publicationApproved: boolean;
}

export interface Project {
  slug: string;
  title: string;
  shortTitle: string;
  eyebrow: string;
  order: number;
  summary: string;
  problem: string;
  role: string;
  actions: string[];
  skills: string[];
  outcomes: Claim[];
  yearLabel: string;
  institution?: Claim;
  audience?: Claim;
  caseIds: string[];
  galleryId?: string;
  timelineId?: string;
  statIds: string[];
  externalLinkIds: string[];
  coverImageId: string;
  seo: SeoMeta;
  internal: InternalTrace;
}

export interface PedagogicalCase {
  id: string;
  anchor: string;
  projectSlug: string;
  order: number;
  title: string;
  shortTitle: string;
  summary: string;
  yearLabel: Claim;
  institution: Claim;
  courseOrAudience: Claim;
  problem: string;
  role: string;
  actions: string[];
  results: Claim[];
  skills: string[];
  evidenceLinkIds: string[];
  galleryId?: string;
  statIds: string[];
  ctaLabel?: string;
  ctaLinkId?: string;
  internal: InternalTrace;
}

export interface Milestone {
  id: string;
  date?: string;
  dateLabel?: string;
  title: string;
  summary: string;
  category: string;
  projectSlug?: string;
  linkId?: string;
  claimStatus: ClaimStatus;
  sourceRefs: string[];
  publicationApproved: boolean;
}

export interface Credential {
  id: string;
  title: string;
  institution: string;
  year: string;
  kind: string;
  summary: string;
  priority: number;
  group: string;
  publicEvidence?: string;
  claimStatus: ClaimStatus;
  sourceRefs: string[];
  publicationApproved: boolean;
}

export interface Recognition {
  id: string;
  title: string;
  institution?: string;
  year: string;
  summary?: string;
  imageId?: string;
  officialNameConfirmed: boolean;
  claimStatus: ClaimStatus;
  sourceRefs: string[];
  publicationApproved: boolean;
}

export interface ExternalLink {
  id: string;
  label: string;
  url: string;
  type: EvidenceType;
  description?: string;
  status: LinkStatus;
  verifiedAt?: string;
  isPrimaryEvidence: boolean;
  openInNewTab: boolean;
  sourceRefs: string[];
  publicationApproved: boolean;
}

export type EvidenceLink = ExternalLink;

export interface Credit {
  id: string;
  displayName: string;
  role: string;
  url?: string;
  usage: string;
  consentStatus: PermissionStatus;
  sourceRef: string;
}

export interface Gallery {
  id: string;
  title?: string;
  intro?: string;
  imageIds: string[];
  layout: 'grid' | 'featured' | 'catalog';
  maxItems: number;
}

export interface Stat {
  id: string;
  value: number;
  prefix?: string;
  suffix?: string;
  unit: string;
  context: string;
  asOf: string;
  precision: 'exact' | 'approximate' | 'range';
  claimStatus: ClaimStatus;
  publicQualifier?: string;
  sourceRefs: string[];
  publicationApproved: boolean;
}
