import { describe, expect, it } from 'vitest';

const componentNames = [
  'Hero',
  'ProjectCard',
  'ProjectHero',
  'PedagogicalCase',
  'Timeline',
  'EvidenceLink',
  'StatBlock',
  'RecognitionCard',
  'CredentialBlock',
  'ExternalLink',
  'ContactBlock',
] as const;

const componentSources = import.meta.glob<string>('../../src/components/content/*.astro', {
  query: '?raw',
  import: 'default',
  eager: true,
});

const getSource = (name: (typeof componentNames)[number]) => {
  const entry = Object.entries(componentSources).find(([file]) => file.endsWith(`/${name}.astro`));
  if (!entry) throw new Error(`No se encontró ${name}.astro`);
  return entry[1];
};
const forbiddenProps = [
  'sourceRefs',
  'permissionRef',
  'reviewedByOwner',
  'reviewedAt',
  'publicationApproved',
  'internal',
  'internalNotes',
] as const;

describe('contratos editoriales públicos', () => {
  it('crea todos los componentes autorizados', () => {
    expect(componentNames.map(getSource)).toHaveLength(componentNames.length);
  });

  it('no acepta nombres de campos internos en sus contratos', () => {
    for (const name of componentNames) {
      const source = getSource(name);
      for (const field of forbiddenProps) expect(source).not.toContain(field);
    }
  });

  it('usa article en ProjectCard y section accesible en PedagogicalCase', () => {
    const projectCard = getSource('ProjectCard');
    const pedagogicalCase = getSource('PedagogicalCase');
    expect(projectCard).toContain('<article');
    expect(pedagogicalCase).toContain('<section');
    expect(pedagogicalCase).toContain('aria-labelledby');
  });

  it('protege enlaces que abren una pestaña nueva', () => {
    const source = getSource('ExternalLink');
    expect(source).toContain('noopener noreferrer');
    expect(source).toContain('se abre en una pestaña nueva');
  });
});
