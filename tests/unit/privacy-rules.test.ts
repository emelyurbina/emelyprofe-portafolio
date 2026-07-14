import { describe, expect, it } from 'vitest';
import type { ImageAsset } from '../../src/types/media';
import { hasForbiddenExtension, validateImageForPublication } from '../../src/utils/privacy';

const validImage: ImageAsset = {
  id: 'IMG-TEST-01',
  src: '/assets/approved/example.webp',
  projectSlug: 'ejemplo-ficticio',
  purpose: 'evidence',
  alt: 'Descripción ficticia.',
  caption: 'Pie ficticio.',
  creditNotRequired: true,
  width: 1200,
  height: 800,
  aspectRatio: 1.5,
  formats: ['avif', 'webp'],
  sizes: '(min-width: 900px) 50vw, 100vw',
  loading: 'lazy',
  privacyClass: 'T1',
  treatment: 'none',
  treatmentApplied: false,
  treatmentApproved: false,
  permissionStatus: 'not-required',
  metadataStripped: true,
  publicationApproved: true,
  sourceRefs: ['SRC-TEST-01'],
  reviewedAt: '2026-01-15T12:00:00Z',
};

describe('reglas de privacidad de imágenes', () => {
  it('acepta un activo ficticio publicable', () => {
    expect(validateImageForPublication(validImage)).toEqual([]);
  });

  it('bloquea T5', () => {
    expect(validateImageForPublication({ ...validImage, privacyClass: 'T5' }).join(' ')).toMatch(/T5/);
  });

  it.each(['T3', 'T4'] as const)('bloquea %s sin tratamiento aprobado', (privacyClass) => {
    const errors = validateImageForPublication({ ...validImage, privacyClass, permissionStatus: 'pending' });
    expect(errors.join(' ')).toMatch(/tratamiento/);
    expect(errors.join(' ')).toMatch(/permiso/);
  });

  it('bloquea metadataStripped=false', () => {
    expect(validateImageForPublication({ ...validImage, metadataStripped: false }).join(' ')).toMatch(/metadataStripped/);
  });

  it.each(['archivo.HEIC', 'archivo.heif', 'archivo.pdf', 'archivo.doc', 'archivo.docx', 'archivo.xml'])(
    'detecta la extensión prohibida de %s',
    (file) => expect(hasForbiddenExtension(file)).toBe(true),
  );
});
