import { DocumentListClient } from './document-list-client';

describe('DocumentListClient', () => {
  const scope = { guardianId: 'guardian-1', careSpaceId: 'space-1', childId: 'child-1', contextToken: 'context-1' };

  it('loads the active-child document projection and maps backend lifecycle safely', async () => {
    const get = jest.fn().mockResolvedValue({
      version: 'creciendo.documents.v1', requestId: 'request-1', nextCursor: null,
      documents: [{
        id: '00000000-0000-4000-8000-000000000012', purpose: 'vaccine_record', displayName: 'carnet.pdf',
        declaredMimeType: 'application/pdf', detectedMimeType: 'application/pdf', sizeBytes: 10,
        sha256: 'a'.repeat(64), lifecycle: 'active', scanState: 'clean',
        createdAt: '2026-08-30T12:00:00.000Z', updatedAt: '2026-08-30T12:00:00.000Z', deletedAt: null,
      }],
    });
    const result = await new DocumentListClient({
      transport: { get }, getSession: () => ({ accessToken: 'token-1', guardianId: 'guardian-1' }),
    }).list({ scope });

    expect(result).toEqual({ ok: true, documents: [{
      id: '00000000-0000-4000-8000-000000000012', fileName: 'carnet.pdf', purpose: 'vaccine_record',
      uploadedAt: '2026-08-30T12:00:00.000Z', sizeBytes: 10, mimeType: 'application/pdf', status: 'active',
    }], hasMore: false });
    expect(get).toHaveBeenCalledWith('/creciendo/v1/documents', expect.objectContaining({ token: 'token-1', headers: { 'X-Child-Context': 'context-1' } }));
  });

  it('rejects a missing context before touching transport', async () => {
    const get = jest.fn();
    const result = await new DocumentListClient({
      transport: { get }, getSession: () => ({ accessToken: 'token-1', guardianId: 'guardian-1' }),
    }).list({ scope: { ...scope, contextToken: undefined } });
    expect(result.ok).toBe(false);
    expect(get).not.toHaveBeenCalled();
  });
});
