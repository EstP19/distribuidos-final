import {
  CreciendoSupabaseClient,
  getSupabaseClient,
  resetSupabaseClientInstance,
  signInWithSupabase,
  SupabaseSession,
} from './supabase-client';
import {supabase} from '../../services/supabase';

describe('Native Supabase Client Foundation', () => {
  test('a transient refresh failure preserves the saved session and does not sign out the SDK',async()=>{
    const client=getSupabaseClient();const saved={accessToken:'fixture-access',refreshToken:'fixture-refresh',expiresAt:Date.now()-1000,guardianId:'10000000-0000-4000-8000-000000000001'};
    client.setSession(saved);
    const sdk=jest.spyOn(supabase.auth,'getSession').mockResolvedValue({data:{session:null},error:null});
    const signOut=jest.spyOn(supabase.auth,'signOut').mockResolvedValue({error:null});
    const fetch=jest.spyOn(globalThis,'fetch').mockRejectedValue(new TypeError('Network request failed'));
    try{await expect(client.refreshSession()).resolves.toBeNull();expect(client.getSession()).toEqual(saved);expect(signOut).not.toHaveBeenCalled();}
    finally{sdk.mockRestore();signOut.mockRestore();fetch.mockRestore();}
  });
  test('restores the newer same-guardian SDK token instead of rotating a stale second refresh token',async()=>{
    const client=getSupabaseClient(),actor='10000000-0000-4000-8000-000000000001';
    client.setSession({accessToken:'old',refreshToken:'old-refresh',expiresAt:0,guardianId:actor});
    const sdk=jest.spyOn(supabase.auth,'getSession').mockResolvedValue({data:{session:{access_token:'fresh-sdk',refresh_token:'fresh-refresh',expires_at:Math.floor(Date.now()/1000)+3600,user:{id:actor}} as never},error:null});
    const fetch=jest.spyOn(globalThis,'fetch').mockRejectedValue(new Error('raw refresh must not run'));
    try{await expect(client.refreshSession()).resolves.toMatchObject({accessToken:'fresh-sdk',guardianId:actor});expect(fetch).not.toHaveBeenCalled();}
    finally{sdk.mockRestore();fetch.mockRestore();}
  });
  beforeEach(() => {
    resetSupabaseClientInstance();
  });

  test('initializes with public config parameters', () => {
    const client = getSupabaseClient();
    expect(client.getUrl()).toBeDefined();
    expect(client.getAnonKey()).toBeDefined();
    expect(client.getSession()).toBeNull();
  });

  test('notifies auth state listeners when session changes', () => {
    const client = new CreciendoSupabaseClient({
      supabaseUrl: 'https://test.supabase.co',
      supabaseAnonKey: 'anon-123',
      agentTrujilloUrl: 'https://api.agent-trujillo.com',
      environment: 'test',
    });

    const listenerMock = jest.fn();
    const unsubscribe = client.onAuthStateChange(listenerMock);

    const session: SupabaseSession = {
      accessToken: 'token-abc',
      refreshToken: 'refresh-xyz',
      expiresAt: Date.now() + 3600000,
      guardianId: 'guardian-1',
    };

    client.setSession(session);
    expect(listenerMock).toHaveBeenCalledWith('SIGNED_IN', session);

    client.clearSession();
    expect(listenerMock).toHaveBeenCalledWith('SIGNED_OUT', null);

    unsubscribe();
    client.setSession(session);
    expect(listenerMock).toHaveBeenCalledTimes(2); // no extra call after unsubscribe
  });

  test('requires auth session for generating signed storage URLs', async () => {
    const client = new CreciendoSupabaseClient({
      supabaseUrl: 'https://test.supabase.co',
      supabaseAnonKey: 'anon-123',
      agentTrujilloUrl: 'https://api.agent-trujillo.com',
      environment: 'test',
    });

    await expect(client.getSignedStorageUrl('documents', 'child1/doc.pdf')).rejects.toThrow(
      'Authentication required'
    );

    client.setSession({
      accessToken: 'token-valid',
      refreshToken: 'refresh-valid',
      expiresAt: Date.now() + 3600000,
      guardianId: 'guardian-1',
    });

    const url = await client.getSignedStorageUrl('documents', 'child1/doc.pdf');
    expect(url).toContain('https://test.supabase.co/storage/v1/object/sign/documents/child1/doc.pdf');
  });

  test('does not mark onboarding complete while ensuring the guardian profile after sign-in', async () => {
    const tokenPayload = btoa(JSON.stringify({ sub: '11111111-1111-4111-8111-111111111111' }))
      .replace(/=/g, '')
      .replace(/\+/g, '-')
      .replace(/\//g, '_');
    const fetchMock = jest.spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          access_token: `header.${tokenPayload}.signature`,
          refresh_token: 'refresh-token',
          expires_in: 3600,
        }),
      } as Response)
      .mockResolvedValueOnce({ ok: true, json: async () => ({}) } as Response);

    const result = await signInWithSupabase('guardian@example.com', 'password');
    await new Promise<void>((resolve) => setImmediate(resolve));

    expect(result.success).toBe(true);
    const profileRequest = fetchMock.mock.calls[1]?.[1] as RequestInit;
    expect(profileRequest.body).toBeDefined();
    expect(profileRequest.body).not.toContain('onboarding_completed_at');

    fetchMock.mockRestore();
  });

  test('waits for the guardian profile bootstrap before resolving sign-in', async () => {
    let releaseProfileRequest!: () => void;
    const profileRequestReleased = new Promise<void>((resolve) => {
      releaseProfileRequest = resolve;
    });
    const tokenPayload = btoa(JSON.stringify({ sub: '22222222-2222-4222-8222-222222222222' }))
      .replace(/=/g, '')
      .replace(/\+/g, '-')
      .replace(/\//g, '_');
    const fetchMock = jest.spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          access_token: `header.${tokenPayload}.signature`,
          refresh_token: 'refresh-token',
          expires_in: 3600,
        }),
      } as Response)
      .mockImplementationOnce(async () => {
        await profileRequestReleased;
        return { ok: true, json: async () => ({}) } as Response;
      });

    let settled = false;
    const signInPromise = signInWithSupabase('guardian@example.com', 'password').then((result) => {
      settled = true;
      return result;
    });
    await new Promise<void>((resolve) => setImmediate(resolve));

    expect(settled).toBe(false);
    releaseProfileRequest();
    await expect(signInPromise).resolves.toMatchObject({ success: true });

    fetchMock.mockRestore();
  });
});
