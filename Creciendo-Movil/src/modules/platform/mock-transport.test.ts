import { MockTransport } from './mock-transport';

describe('Deterministic Transport Fixtures Module', () => {
  test('returns registered mock HTTP response cleanly', async () => {
    const mock = new MockTransport();
    mock.registerHandler('/api/v1/child/growth', {
      status: 200,
      data: { weightKg: 10.5 },
    });

    const res = await mock.mockFetch<{ weightKg: number }>('/api/v1/child/growth');
    expect(res.ok).toBe(true);
    expect(res.status).toBe(200);
    expect(res.data).toEqual({ weightKg: 10.5 });
  });

  test('handles 404 for unregistered paths', async () => {
    const mock = new MockTransport();
    const res = await mock.mockFetch('/api/v1/unknown');
    expect(res.ok).toBe(false);
    expect(res.status).toBe(404);
  });

  test('simulates network errors correctly', async () => {
    const mock = new MockTransport();
    mock.registerHandler('/api/v1/error', {
      shouldFail: true,
      errorMessage: 'Network timeout',
    });

    await expect(mock.mockFetch('/api/v1/error')).rejects.toThrow('Network timeout');
  });

  test('generates NDJSON stream lines from mock events', () => {
    const mock = new MockTransport();
    mock.registerHandler('/api/v1/stream', {
      streamEvents: [
        { seq: 1, event: 'start', data: {} },
        { seq: 2, event: 'DONE', data: {} },
      ],
    });

    const streamText = mock.mockNdjsonStream('/api/v1/stream');
    expect(streamText).toContain('"event":"start"');
    expect(streamText).toContain('"event":"DONE"');
  });
});
