import { describe, expect, it } from 'vitest';
import { claimSchema, internalTraceSchema } from '../../src/schemas/common';
import { profileSchema, statSchema } from '../../src/schemas/content';
import { assertMetricMeaningPreserved, assertPublishableClaim } from '../../src/utils/content';
import type { Stat } from '../../src/types/content';

const publishedTrace = {
  editorialStatus: 'published' as const,
  sourceRefs: ['SRC-TEST-01'],
  reviewedByOwner: true,
  reviewedAt: '2026-01-15T12:00:00Z',
  publicationApproved: true,
};

describe('esquemas editoriales', () => {
  it('acepta contenido ficticio published con aprobación completa', () => {
    expect(profileSchema.safeParse({ title: 'Título ficticio', summary: 'Resumen neutro.', internal: publishedTrace }).success).toBe(true);
  });

  it('bloquea una afirmación pending', () => {
    const claim = {
      id: 'CLAIM-TEST-01',
      publicText: 'Afirmación ficticia.',
      status: 'pending' as const,
      sourceRefs: ['SRC-TEST-01'],
      publicationApproved: false,
    };
    expect(claimSchema.safeParse(claim).success).toBe(true);
    expect(() => assertPublishableClaim(claim)).toThrow(/pending/);
  });

  it('rechaza internalNotes como campo libre', () => {
    expect(internalTraceSchema.safeParse({ ...publishedTrace, internalNotes: 'No permitido' }).success).toBe(false);
  });

  it('obliga a conservar unidad, contexto, fecha y precisión de una cifra', () => {
    const source: Stat = {
      id: 'STAT-TEST-01', value: 12, unit: 'elementos', context: 'ejemplo ficticio', asOf: '2026',
      precision: 'exact', claimStatus: 'confirmed', sourceRefs: ['SRC-TEST-01'], publicationApproved: true,
    };
    expect(statSchema.safeParse(source).success).toBe(true);
    expect(() => assertMetricMeaningPreserved(source, { ...source, unit: 'personas' })).toThrow(/unit/);
  });
});
