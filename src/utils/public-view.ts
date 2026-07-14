import { assertPublishableContent } from './content';

const INTERNAL_FIELDS = new Set([
  'internal',
  'sourceRefs',
  'permissionRef',
  'reviewedByOwner',
  'reviewedAt',
  'publicationApproved',
  'claimStatus',
  'status',
  'permissionStatus',
  'privacyClass',
  'treatment',
  'treatmentApplied',
  'treatmentApproved',
  'metadataStripped',
  'creditId',
  'svgSanitized',
]);

type InternalField =
  | 'internal'
  | 'sourceRefs'
  | 'permissionRef'
  | 'reviewedByOwner'
  | 'reviewedAt'
  | 'publicationApproved'
  | 'claimStatus'
  | 'status'
  | 'permissionStatus'
  | 'privacyClass'
  | 'treatment'
  | 'treatmentApplied'
  | 'treatmentApproved'
  | 'metadataStripped'
  | 'creditId'
  | 'svgSanitized';

export type PublicView<T> = T extends readonly (infer Item)[]
  ? PublicView<Item>[]
  : T extends object
    ? { [Key in keyof T as Key extends InternalField ? never : Key]: PublicView<T[Key]> }
    : T;

function stripInternalFields(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(stripInternalFields);
  if (!value || typeof value !== 'object') return value;

  return Object.fromEntries(
    Object.entries(value)
      .filter(([key]) => !INTERNAL_FIELDS.has(key))
      .map(([key, child]) => [key, stripInternalFields(child)]),
  );
}

export function toPublicView<T>(value: T): PublicView<T> {
  assertPublishableContent(value);
  return stripInternalFields(value) as PublicView<T>;
}
