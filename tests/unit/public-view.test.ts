import { describe, expect, it } from 'vitest';
import { toPublicView } from '../../src/utils/public-view';

const editorialObject = {
  title: 'Contenido ficticio',
  internal: {
    editorialStatus: 'published' as const,
    sourceRefs: ['SRC-TEST-01'],
    permissionRef: 'PERM-TEST-01',
    reviewedByOwner: true,
    reviewedAt: '2026-01-15T12:00:00Z',
    publicationApproved: true,
  },
  claims: [{
    id: 'CLAIM-TEST-01',
    publicText: 'Texto público ficticio.',
    status: 'confirmed' as const,
    sourceRefs: ['SRC-TEST-01'],
    publicationApproved: true,
  }],
};

describe('vista pública', () => {
  it('elimina trazabilidad y campos internos de forma recursiva', () => {
    const result = toPublicView(editorialObject) as Record<string, unknown>;
    const serialized = JSON.stringify(result);
    expect(serialized).not.toContain('internal');
    expect(serialized).not.toContain('sourceRefs');
    expect(serialized).not.toContain('permissionRef');
    expect(serialized).not.toContain('reviewedAt');
    expect(serialized).not.toContain('publicationApproved');
    expect(serialized).not.toContain('status');
  });

  it('impide crear una vista pública con claims pending', () => {
    const pending = { ...editorialObject, claims: [{ ...editorialObject.claims[0], status: 'pending' as const }] };
    expect(() => toPublicView(pending)).toThrow(/pending/);
  });
});
