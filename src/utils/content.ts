import type { Claim, InternalTrace, Stat } from '../types/content';

export function assertNoInternalNotes(value: unknown, path = 'root'): void {
  if (Array.isArray(value)) {
    value.forEach((item, index) => assertNoInternalNotes(item, `${path}[${index}]`));
    return;
  }
  if (!value || typeof value !== 'object') return;

  for (const [key, child] of Object.entries(value)) {
    if (key === 'internalNotes') {
      throw new Error(`Campo prohibido internalNotes en ${path}.`);
    }
    assertNoInternalNotes(child, `${path}.${key}`);
  }
}

export function assertPublishableTrace(internal: InternalTrace): void {
  if (internal.editorialStatus !== 'published') {
    throw new Error('Solo el contenido con editorialStatus=published puede producir vista pública.');
  }
  if (!internal.publicationApproved) throw new Error('Falta publicationApproved=true.');
  if (!internal.reviewedByOwner) throw new Error('Falta reviewedByOwner=true.');
  if (!internal.reviewedAt) throw new Error('Falta reviewedAt.');
  if (internal.claimStatus === 'pending') throw new Error('El contenido pending no puede publicarse.');
}

export function assertPublishableClaim(claim: Claim): void {
  if (claim.status === 'pending') throw new Error('Una afirmación pending no puede producir contenido público.');
  if (!claim.publicationApproved) throw new Error('La afirmación no tiene aprobación de publicación.');
  if (claim.status === 'declared' && !claim.publicQualifier) {
    throw new Error('Una afirmación declared requiere publicQualifier.');
  }
}

export function assertPublishableContent(value: unknown): void {
  assertNoInternalNotes(value);

  const visit = (candidate: unknown): void => {
    if (Array.isArray(candidate)) {
      candidate.forEach(visit);
      return;
    }
    if (!candidate || typeof candidate !== 'object') return;

    const record = candidate as Record<string, unknown>;
    if (record.internal && typeof record.internal === 'object') {
      assertPublishableTrace(record.internal as unknown as InternalTrace);
    }
    if ('status' in record && 'publicText' in record) {
      assertPublishableClaim(record as unknown as Claim);
    }
    if (record.claimStatus === 'pending') {
      throw new Error('Un dato con claimStatus=pending no puede producir contenido público.');
    }
    Object.values(record).forEach(visit);
  };

  visit(value);
}

export function assertMetricMeaningPreserved(source: Stat, candidate: Stat): void {
  const protectedFields: Array<keyof Stat> = ['unit', 'context', 'asOf', 'precision'];
  for (const field of protectedFields) {
    if (source[field] !== candidate[field]) {
      throw new Error(`La cifra cambió su ${field}; debe conservar unidad, contexto, fecha y precisión.`);
    }
  }
}
