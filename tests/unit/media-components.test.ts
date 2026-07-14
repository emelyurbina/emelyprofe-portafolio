import { describe, expect, it } from 'vitest';

const componentSources = import.meta.glob<string>('../../src/components/media/*.astro', {
  query: '?raw',
  import: 'default',
  eager: true,
});

const getSource = (name: string) => {
  const entry = Object.entries(componentSources).find(([file]) => file.endsWith(`/${name}.astro`));
  if (!entry) throw new Error(`No se encontró ${name}.astro`);
  return entry[1];
};

describe('componentes de medios protegidos', () => {
  it('crea SafeImage, Gallery y FigureCaption', () => {
    expect(['SafeImage', 'Gallery', 'FigureCaption'].map(getSource)).toHaveLength(3);
  });

  it('SafeImage exige una fuente importada por Astro y usa carga diferida por defecto', () => {
    const source = getSource('SafeImage');
    expect(source).toContain('ImageMetadata');
    expect(source).toContain("image.loading ?? 'lazy'");
    expect(source).not.toContain('src: string');
  });

  it('Gallery admite estado vacío sin carrusel, lightbox ni JavaScript cliente', () => {
    const source = getSource('Gallery');
    expect(source).toContain('images.length === 0');
    expect(source).toContain('máximo de cuatro');
    expect(source).not.toMatch(/<script|carousel|lightbox|autoplay/i);
  });

  it('ningún componente recibe campos internos', () => {
    const combined = Object.values(componentSources).join('\n');
    for (const field of [
      'sourceRefs', 'permissionRef', 'reviewedAt', 'publicationApproved', 'privacyClass', 'metadataStripped',
    ]) expect(combined).not.toContain(field);
  });
});
