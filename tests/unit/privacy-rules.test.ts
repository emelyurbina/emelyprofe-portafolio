import { describe, expect, it } from 'vitest';
import type { ImageAsset } from '../../src/types/media';
import {
  hasRiskyFilename,
  isAllowedPublicImageExtension,
  isForbiddenDirectory,
  isForbiddenExtension,
  isInformativeImage,
  requiresPermission,
  requiresTreatment,
  sanitizePublicImageData,
  validateImageForPublication,
} from '../../src/utils/privacy';

const validImage: ImageAsset = {
  id: 'IMG-TEST-01',
  src: 'src/assets/images/approved/simuladores/gallery/example.webp',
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

  it('bloquea T2 sin tratamiento aplicado y aprobado', () => {
    const errors = validateImageForPublication({ ...validImage, privacyClass: 'T2', treatment: 'crop' });
    expect(errors.join(' ')).toMatch(/T2.*tratamiento|tratamiento.*T2/i);
  });

  it.each(['T3', 'T4'] as const)('bloquea %s sin tratamiento ni permiso aprobado', (privacyClass) => {
    const errors = validateImageForPublication({ ...validImage, privacyClass, permissionStatus: 'pending' });
    expect(errors.join(' ')).toMatch(/tratamiento/);
    expect(errors.join(' ')).toMatch(/permiso/);
  });

  it('bloquea metadataStripped=false', () => {
    expect(validateImageForPublication({ ...validImage, metadataStripped: false }).join(' ')).toMatch(/metadataStripped/);
  });

  it.each([
    'archivo.HEIC', 'archivo.heif', 'archivo.pdf', 'archivo.doc', 'archivo.docx', 'archivo.xml', 'archivo.zip',
    'archivo.rar', 'archivo.7z', 'archivo.psd', 'archivo.ai', 'archivo.indd', 'archivo.pages', 'archivo.key',
    'archivo.numbers',
  ])('detecta la extensión prohibida de %s', (file) => {
    expect(isForbiddenExtension(file)).toBe(true);
  });

  it.each(['foto.avif', 'foto.webp', 'foto.jpg', 'foto.jpeg', 'foto.png', 'icono.svg'])(
    'admite el formato público de %s',
    (file) => expect(isAllowedPublicImageExtension(file)).toBe(true),
  );

  it('detecta carpetas prohibidas y nombres riesgosos', () => {
    expect(isForbiddenDirectory('src/assets/images/original/foto.webp')).toBe(true);
    expect(hasRiskyFilename('gallery/grupo-estudiante-01.webp')).toBe(true);
    expect(hasRiskyFilename('gallery/actividad-aula.webp')).toBe(false);
  });

  it('distingue imágenes informativas, tratamiento y permiso', () => {
    expect(isInformativeImage(validImage)).toBe(true);
    expect(requiresTreatment({ privacyClass: 'T2' })).toBe(true);
    expect(requiresPermission({ privacyClass: 'T3' })).toBe(true);
    expect(requiresPermission({ privacyClass: 'T2' })).toBe(false);
  });

  it('exige alt, pie y crédito para una imagen informativa', () => {
    const errors = validateImageForPublication({
      ...validImage,
      alt: '',
      caption: '',
      creditNotRequired: undefined,
    }).join(' ');
    expect(errors).toMatch(/alt/);
    expect(errors).toMatch(/pie/);
    expect(errors).toMatch(/crédito/);
  });

  it('acepta una imagen decorativa sólo con alt vacío explícito', () => {
    const decorative = { ...validImage, purpose: 'decorative' as const, alt: '', caption: '' };
    expect(validateImageForPublication(decorative)).toEqual([]);
    expect(validateImageForPublication({ ...decorative, alt: 'Texto indebido' }).join(' ')).toMatch(/alt vacío/);
  });

  it('exige sanitización explícita para SVG', () => {
    const svg: ImageAsset = {
      ...validImage,
      src: 'src/assets/images/approved/shared/portrait/icono.svg',
      formats: ['svg'],
    };
    expect(validateImageForPublication(svg).join(' ')).toMatch(/svgSanitized/);
    expect(validateImageForPublication({ ...svg, svgSanitized: true })).toEqual([]);
  });

  it('limita prioridad alta a una portada eager', () => {
    expect(validateImageForPublication({ ...validImage, fetchPriority: 'high' }).join(' ')).toMatch(/prioridad alta/i);
    expect(validateImageForPublication({
      ...validImage,
      purpose: 'cover',
      loading: 'eager',
      fetchPriority: 'high',
    })).toEqual([]);
  });

  it('sanea el DTO y elimina trazabilidad y decisiones privadas', () => {
    const serialized = JSON.stringify(sanitizePublicImageData(validImage));
    for (const field of [
      'sourceRefs', 'permissionRef', 'reviewedAt', 'publicationApproved', 'privacyClass', 'treatment',
      'permissionStatus', 'metadataStripped', 'creditId',
    ]) expect(serialized).not.toContain(field);
  });
});
