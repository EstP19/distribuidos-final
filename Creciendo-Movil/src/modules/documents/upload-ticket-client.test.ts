import { Platform } from 'react-native';
import { createDocumentUploadHeaders, UploadTicketClient, UploadTicketTransport } from './upload-ticket-client';

const HASH = 'a'.repeat(64);
const ticket = {
  kind: 'upload' as const, id: '11111111-1111-4111-8111-111111111111', documentId: '22222222-2222-4222-8222-222222222222', audience: 'guardian' as const,
  uploadUrl: 'https://storage.example.test/upload', requiredHeaders: { 'content-type': 'image/jpeg', 'x-upsert': 'false' }, sizeBytes: 4, mimeType: 'image/jpeg', sha256: HASH,
  issuedAt: '2026-08-30T12:00:00.000Z', expiresAt: '2026-08-30T12:02:00.000Z', nonceSha256: HASH,
};
const request = { purpose: 'clinical_attachment' as const, fileName: 'photo.jpg', declaredMimeType: 'image/jpeg', sizeBytes: 4, checksum: { algorithm: 'sha256' as const, value: HASH }, consent: { granted: true as const, purpose: 'document_upload' as const }, retentionClass: 'child_record' as const, idempotencyKey: 'upload-test-1' };
const scope = { guardianId: 'guardian-1', careSpaceId: 'space-1', childId: 'child-1', contextToken: 'context-1' };

describe('UploadTicketClient', () => {
  test('uses the native file uploader for binary transfer when fetch cannot carry the body', async () => {
    const upload = jest.fn().mockResolvedValue({ status: 200, body: '', headers: {} });
    const client = new UploadTicketClient({ getSession: () => ({ accessToken: 'token-1', guardianId: 'guardian-1' }), now: () => new Date('2026-08-30T12:01:00.000Z') });
    await expect(client.executeFileUpload({
      file: { upload },
      ticket,
      scope,
      sizeBytes: 4,
      mimeType: 'image/jpeg',
      sha256: HASH,
    })).resolves.toMatchObject({ ok: true, documentId: ticket.documentId });
    expect(upload).toHaveBeenCalledWith(ticket.uploadUrl, expect.objectContaining({
      httpMethod: 'PUT',
      headers: expect.objectContaining({ Authorization: 'Bearer token-1', 'X-Child-Context': 'context-1' }),
    }));
    expect(upload.mock.calls[0][1].headers).not.toHaveProperty('Content-Length');
  });

  test('builds binary upload headers with the exact content length required by the backend', () => {
    expect(createDocumentUploadHeaders(ticket, 'token-1', 'context-1', 4)).toEqual({
      ...ticket.requiredHeaders,
      Authorization: 'Bearer token-1',
      'X-Child-Context': 'context-1',
      'Content-Length': '4',
    });
  });

  test('posts the canonical request with session and child context, then parses the ticket', async () => {
    const post = jest.fn().mockResolvedValue({ ok: true, status: 'issued', ticket });
    const transport: UploadTicketTransport = { post };
    const client = new UploadTicketClient({ transport, getSession: () => ({ accessToken: 'token-1', guardianId: 'guardian-1' }) });
    const result = await client.requestUploadTicket({ scope, request });
    expect(result.ok).toBe(true);
    expect(post).toHaveBeenCalledWith('/creciendo/v1/documents/upload-ticket', request, expect.objectContaining({ token: 'token-1', idempotencyKey: 'upload-test-1', headers: { 'X-Child-Context': 'context-1' } }));
  });

  test('fails closed without a matching authenticated guardian or with malformed backend output', async () => {
    const post = jest.fn().mockResolvedValue({ ok: true, status: 'issued', ticket: { ...ticket, documentId: 'not-uuid' } });
    const client = new UploadTicketClient({ transport: { post }, getSession: () => ({ accessToken: 'token-1', guardianId: 'other-guardian' }) });
    await expect(client.requestUploadTicket({ scope, request })).resolves.toMatchObject({ ok: false, code: 'NOT_AUTHORIZED' });
    const authorized = new UploadTicketClient({ transport: { post }, getSession: () => ({ accessToken: 'token-1', guardianId: 'guardian-1' }) });
    await expect(authorized.requestUploadTicket({ scope, request })).resolves.toMatchObject({ ok: false, code: 'INVALID_RESPONSE' });
  });

  test('uploads the exact body once, validates ticket metadata, reports progress and supports cancellation', async () => {
    const fetcher = jest.fn().mockResolvedValue({ ok: true, status: 200 });
    const progress: number[] = [];
    const client = new UploadTicketClient({ transport: { post: jest.fn() }, getSession: () => ({ accessToken: 'token-1', guardianId: 'guardian-1' }), fetcher, now: () => new Date('2026-08-30T12:01:00.000Z') });
    await expect(client.executeUpload({ ticket, scope, body: new Uint8Array([1, 2, 3, 4]), sizeBytes: 4, mimeType: 'image/jpeg', sha256: HASH, onProgress: (value) => progress.push(value.percentage) })).resolves.toMatchObject({ ok: true, documentId: ticket.documentId });
    expect(fetcher).toHaveBeenCalledWith(ticket.uploadUrl, expect.objectContaining({
      method: 'PUT',
      body: expect.any(Uint8Array),
      headers: expect.objectContaining(ticket.requiredHeaders),
    }));
    expect(progress).toEqual([0, 100]);
    const controller = new AbortController(); controller.abort();
    await expect(client.executeUpload({ ticket, scope, body: new Uint8Array([1]), sizeBytes: 1, mimeType: 'image/jpeg', sha256: HASH, signal: controller.signal })).resolves.toMatchObject({ ok: false, code: 'CANCELLED' });
  });

  test('lets the browser set Content-Length while retaining the authenticated upload headers', async () => {
    const platform = jest.replaceProperty(Platform, 'OS', 'web');
    try {
      const fetcher = jest.fn().mockResolvedValue({ ok: true });
      const client = new UploadTicketClient({
        transport: { post: jest.fn() },
        getSession: () => ({ accessToken: 'token-1', guardianId: 'guardian-1' }),
        fetcher,
        now: () => new Date('2026-08-30T12:01:00.000Z'),
      });
      const body = new Uint8Array([1, 2, 3, 4]);
      await expect(client.executeUpload({ ticket, scope, body, sizeBytes: 4, mimeType: 'image/jpeg', sha256: HASH })).resolves.toMatchObject({ ok: true });
      expect(fetcher).toHaveBeenCalledWith(ticket.uploadUrl, expect.objectContaining({
        body,
        headers: { ...ticket.requiredHeaders, Authorization: 'Bearer token-1', 'X-Child-Context': 'context-1' },
      }));
    } finally {
      platform.restore();
    }
  });

  test('includes the authenticated session and child context on the binary upload', async () => {
    const fetcher = jest.fn().mockResolvedValue({ ok: true, status: 200 });
    const client = new UploadTicketClient({
      transport: { post: jest.fn() },
      getSession: () => ({ accessToken: 'token-1', guardianId: 'guardian-1' }),
      fetcher,
      now: () => new Date('2026-08-30T12:01:00.000Z'),
    });

    await expect(client.executeUpload({
      ticket,
      scope,
      body: new Uint8Array([1, 2, 3, 4]),
      sizeBytes: 4,
      mimeType: 'image/jpeg',
      sha256: HASH,
    })).resolves.toMatchObject({ ok: true, documentId: ticket.documentId });

    expect(fetcher).toHaveBeenCalledWith(ticket.uploadUrl, expect.objectContaining({
      headers: {
        ...ticket.requiredHeaders,
        Authorization: 'Bearer token-1',
        'X-Child-Context': 'context-1',
        'Content-Length': '4',
      },
    }));
  });
});
