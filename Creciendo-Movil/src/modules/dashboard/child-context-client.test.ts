import { getSupabaseClient } from '../platform/supabase-client';
import {
  CreciendoChildContextClient,
  type ChildContextHttpTransport,
} from './child-context-client';

const GUARDIAN_ID = '10000000-0000-4000-8000-000000000001';
const CARE_SPACE_ID = '20000000-0000-4000-8000-000000000002';
const CHILD_ID = '30000000-0000-4000-8000-000000000003';
const ACCESS_TOKEN = 'access-token-for-test-only';
const EXPIRES_AT = '2030-01-01T00:00:00.000Z';

function successPayload(overrides: Record<string, unknown> = {}) {
  return {
    version: 'creciendo.channel.v1',
    requestId: 'request-01',
    childContextToken: 'opaque.child.context.token',
    expiresAt: EXPIRES_AT,
    scopeVersion: 'authorized-child-scope.v1',
    child: { reference: CHILD_ID, displayName: 'Luna' },
    capabilities: {
      channelVersion: 'creciendo.channel.v1',
      eventVersion: 'creciendo.channel-event.v1',
      widgetVersions: [],
      ndjson: true,
    },
    ...overrides,
  };
}

function session() {
  return {
    accessToken: ACCESS_TOKEN,
    refreshToken: 'refresh-token-for-test-only',
    expiresAt: 1_893_456_000,
    guardianId: GUARDIAN_ID,
  };
}

function request(overrides: Record<string, unknown> = {}) {
  return {
    guardianId: GUARDIAN_ID,
    careSpaceId: CARE_SPACE_ID,
    childId: CHILD_ID,
    ...overrides,
  };
}

function transportReturning(payload: unknown): ChildContextHttpTransport {
  return {
    post: jest.fn().mockResolvedValue(payload),
  };
}

describe('child-context-client module', () => {
  beforeEach(() => {
    getSupabaseClient().setSession(session());
  });

  afterEach(() => {
    getSupabaseClient().setSession(null);
  });

  test('requests and validates signed context without sending local authority IDs', async () => {
    const transport = transportReturning(successPayload());
    const client = new CreciendoChildContextClient({
      httpClient: transport,
      nonceFactory: () => 'nonce.test.01',
      now: () => new Date('2029-01-01T00:00:00.000Z'),
    });

    const result = await client.acquireChildContext(request());

    expect(result.status).toBe('success');
    if (result.status === 'success') {
      expect(result.contextToken).toBe('opaque.child.context.token');
      expect(result.expiresAt).toBe(EXPIRES_AT);
      expect(result.scope).toMatchObject({
        guardianId: GUARDIAN_ID,
        careSpaceId: CARE_SPACE_ID,
        childId: CHILD_ID,
        childFirstName: 'Luna',
        contextToken: 'opaque.child.context.token',
      });
      expect(Object.isFrozen(result.scope)).toBe(true);
    }

    expect(transport.post).toHaveBeenCalledWith(
      '/creciendo/v1/child-context',
      {
        version: 'creciendo.channel.v1',
        childId: CHILD_ID,
        nonce: 'nonce.test.01',
        capabilities: {
          channelVersions: ['creciendo.channel.v1'],
          eventVersions: ['creciendo.channel-event.v1'],
          widgetVersions: [],
          ndjson: true,
        },
      },
      expect.objectContaining({ token: ACCESS_TOKEN }),
    );
    const sentBody = (transport.post as jest.Mock).mock.calls[0][1] as Record<string, unknown>;
    expect(sentBody).not.toHaveProperty('guardianId');
    expect(sentBody).not.toHaveProperty('careSpaceId');
  });

  test('fails closed without a session or when the session belongs to another guardian', async () => {
    const transport = transportReturning(successPayload());
    const client = new CreciendoChildContextClient({ httpClient: transport });

    getSupabaseClient().setSession(null);
    const missing = await client.acquireChildContext(request());
    expect(missing).toEqual({ status: 'error', code: 'UNAUTHORIZED', message: 'Guardian session required.' });
    expect(transport.post).not.toHaveBeenCalled();

    getSupabaseClient().setSession({ ...session(), guardianId: '40000000-0000-4000-8000-000000000004' });
    const foreign = await client.acquireChildContext(request());
    expect(foreign).toEqual({ status: 'error', code: 'FORBIDDEN', message: 'Guardian scope mismatch.' });
    expect(transport.post).not.toHaveBeenCalled();
  });

  test('rejects missing local scope and malformed child IDs before transport', async () => {
    const transport = transportReturning(successPayload());
    const client = new CreciendoChildContextClient({ httpClient: transport });

    await expect(client.acquireChildContext(request({ careSpaceId: '' }))).resolves.toMatchObject({
      status: 'error',
      code: 'FORBIDDEN',
    });
    await expect(client.acquireChildContext(request({ childId: 'child-not-uuid' }))).resolves.toMatchObject({
      status: 'error',
      code: 'INVALID_REQUEST',
    });
    expect(transport.post).not.toHaveBeenCalled();
  });

  test.each([
    ['wrong version', { version: 'creciendo.channel.v2' }],
    ['wrong child reference', { child: { reference: '40000000-0000-4000-8000-000000000004', displayName: 'Luna' } }],
    ['unsafe display name', { child: { reference: CHILD_ID, displayName: 'Luna\u0000' } }],
    ['empty token', { childContextToken: ' ' }],
    ['past expiry', { expiresAt: '2020-01-01T00:00:00.000Z' }],
  ])('rejects %s response before exposing a scope', async (_caseName, override) => {
    const transport = transportReturning(successPayload(override));
    const client = new CreciendoChildContextClient({
      httpClient: transport,
      now: () => new Date('2029-01-01T00:00:00.000Z'),
    });

    const result = await client.acquireChildContext(request());

    expect(result).toMatchObject({ status: 'error', code: 'INVALID_RESPONSE' });
  });

  test('maps backend authorization, conflict, service, and network failures safely', async () => {
    for (const [status, code] of [
      [401, 'UNAUTHORIZED'],
      [404, 'NOT_FOUND'],
      [409, 'CONFLICT'],
      [503, 'SERVICE_UNAVAILABLE'],
      [0, 'NETWORK_ERROR'],
    ] as const) {
      const transport: ChildContextHttpTransport = {
        post: jest.fn().mockRejectedValue({ httpStatus: status, code: 'backend-private-code', message: 'private details' }),
      };
      const client = new CreciendoChildContextClient({ httpClient: transport });
      const result = await client.acquireChildContext(request());
      expect(result).toMatchObject({ status: 'error', code });
      expect(JSON.stringify(result)).not.toMatch(/private details|backend-private-code|access-token-for-test-only/i);
    }
  });

  test('supports deterministic mock transport without making it an authorization source', async () => {
    const mockTransport = jest.fn().mockResolvedValue({
      status: 'error' as const,
      code: 'EXPIRED' as const,
      message: 'Token context expired.',
    });
    const client = new CreciendoChildContextClient();

    const result = await client.acquireChildContext({ ...request(), mockTransport });

    expect(mockTransport).toHaveBeenCalled();
    expect(result).toEqual({ status: 'error', code: 'EXPIRED', message: 'Token context expired.' });
  });

  test('returns cancellation and discards a late response from an older request', async () => {
    let resolveFirst!: (value: unknown) => void;
    const transport: ChildContextHttpTransport = {
      post: jest.fn()
        .mockImplementationOnce(() => new Promise((resolve) => { resolveFirst = resolve; }))
        .mockResolvedValueOnce(successPayload()),
    };
    const client = new CreciendoChildContextClient({ httpClient: transport });

    const first = client.acquireChildContext(request());
    const second = client.acquireChildContext(request({ childId: '40000000-0000-4000-8000-000000000004' }));
    resolveFirst(successPayload());

    await expect(first).resolves.toMatchObject({ status: 'error', code: 'STALE' });
    await expect(second).resolves.toMatchObject({ status: 'error', code: 'INVALID_RESPONSE' });

    const controller = new AbortController();
    controller.abort();
    await expect(client.acquireChildContext({ ...request(), signal: controller.signal })).resolves.toMatchObject({
      status: 'error',
      code: 'CANCELLED',
    });
  });

  test('cleanup cancels pending work and clears the client boundary', async () => {
    let rejectPending!: (error: unknown) => void;
    const transport: ChildContextHttpTransport = {
      post: jest.fn().mockImplementation(() => new Promise((_resolve, reject) => { rejectPending = reject; })),
    };
    const client = new CreciendoChildContextClient({ httpClient: transport });
    const pending = client.acquireChildContext(request());
    client.cleanup();
    rejectPending(new Error('aborted by cleanup'));

    await expect(pending).resolves.toMatchObject({ status: 'error', code: 'CANCELLED' });
    expect(client.hasPendingRequest()).toBe(false);
  });
});
