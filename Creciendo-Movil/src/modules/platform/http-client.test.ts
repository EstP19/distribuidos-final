import { CreciendoApiError } from './api-errors';
import { CreciendoHttpClient } from './http-client';

describe('Authenticated HTTP Client Module', () => {
  const originalFetch = global.fetch;

  test('keeps the timeout active while the response body is still pending', async () => {
    jest.useFakeTimers();
    global.fetch = jest.fn(async (_url, options) => ({ ok: true, status: 200,
      headers: { get: () => 'application/json' },
      json: () => new Promise((_resolve, reject) => options?.signal?.addEventListener('abort', () => reject(Object.assign(new Error('aborted'), { name: 'AbortError' })))),
    })) as never;
    try {
      const result = new CreciendoHttpClient('https://fixture.invalid', 100).get('/fixture');
      const assertion = expect(result).rejects.toMatchObject({ code: 'NETWORK_ERROR' });
      await jest.advanceTimersByTimeAsync(101);
      await assertion;
    } finally { jest.useRealTimers(); }
  });

  afterEach(() => {
    global.fetch = originalFetch;
  });

  test('makes successful GET request and parses JSON response', async () => {
    const mockData = { id: 'child-123', name: 'Mateo' };

    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      status: 200,
      headers: { get: () => 'application/json' },
      json: async () => mockData,
    } as any);

    const client = new CreciendoHttpClient('https://api.agent-trujillo.test');
    const result = await client.get<{ id: string; name: string }>('/children/child-123', {
      token: 'jwt-bearer-token',
    });

    expect(result).toEqual(mockData);
    expect(global.fetch).toHaveBeenCalledWith(
      'https://api.agent-trujillo.test/children/child-123',
      expect.objectContaining({
        method: 'GET',
        headers: expect.objectContaining({
          Authorization: 'Bearer jwt-bearer-token',
        }),
      })
    );
  });

  test('attaches Idempotency-Key header on mutating POST requests', async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      status: 201,
      headers: { get: () => 'application/json' },
      json: async () => ({ status: 'created' }),
    } as any);

    const client = new CreciendoHttpClient('https://api.agent-trujillo.test');
    await client.post('/observations', { note: 'First words' }, { idempotencyKey: 'idemp-key-999' });

    expect(global.fetch).toHaveBeenCalledWith(
      'https://api.agent-trujillo.test/observations',
      expect.objectContaining({
        method: 'POST',
        headers: expect.objectContaining({
          'Idempotency-Key': 'idemp-key-999',
        }),
      })
    );
  });

  test('throws typed CreciendoApiError on non-ok HTTP response', async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: false,
      status: 401,
      headers: { get: () => 'application/json' },
      json: async () => ({ code: 'UNAUTHORIZED', message: 'Token expired', requestId: 'req_401' }),
    } as any);

    const client = new CreciendoHttpClient('https://api.agent-trujillo.test');

    await expect(client.get('/protected')).rejects.toThrow(CreciendoApiError);
  });
});
