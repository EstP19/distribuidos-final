import { CreciendoSupabaseClient } from './supabase-client';
import { StorageService } from '../../services/storage';
import { supabase } from '../../services/supabase';

const fixture = { guardianId: 'fixture-deleted-guardian', accessToken: 'fixture-access', refreshToken: 'fixture-refresh', expiresAt: Date.now() + 3600000 };
afterEach(() => jest.restoreAllMocks());

test('an in-flight stored-session read cannot restore a guardian after explicit logout', async () => {
  const client = new CreciendoSupabaseClient();
  let finish!: (value: unknown) => void;
  jest.spyOn(StorageService, 'getItem').mockImplementationOnce(() => new Promise(resolve => { finish = resolve; }) as never);
  const sdk = jest.spyOn(supabase.auth, 'getSession').mockResolvedValue({ data: { session: null }, error: null });
  const pending = client.restoreSession();
  client.setSession(null);
  finish(fixture);
  expect(await pending).toBeNull();
  expect(client.getSession()).toBeNull();
  expect(sdk).not.toHaveBeenCalled();
});

test('explicit logout blocks fallback to a stale SDK session until a new login', async () => {
  const client = new CreciendoSupabaseClient();
  client.setSession(fixture);
  client.setSession(null);
  const sdk = jest.spyOn(supabase.auth, 'getSession').mockResolvedValue({ data: { session: { access_token: 'fixture-old-sdk', refresh_token: 'fixture-old-refresh', user: { id: fixture.guardianId } } as never }, error: null });
  expect(await client.restoreSession()).toBeNull();
  expect(sdk).not.toHaveBeenCalled();
  client.setSession({ ...fixture, guardianId: 'fixture-new-guardian' });
  expect((await client.restoreSession())?.guardianId).toBe('fixture-new-guardian');
});

test('an SDK read already in flight cannot resurrect the deleted guardian', async () => {
  const client = new CreciendoSupabaseClient();
  jest.spyOn(StorageService, 'getItem').mockResolvedValue(null);
  let finish!: (value: unknown) => void;
  const sdk = jest.spyOn(supabase.auth, 'getSession').mockImplementationOnce(() => new Promise(resolve => { finish = resolve; }) as never);
  const pending = client.restoreSession();
  await Promise.resolve();
  expect(sdk).toHaveBeenCalledTimes(1);
  client.setSession(null);
  finish({ data: { session: { access_token: 'fixture-old-sdk', refresh_token: 'fixture-old-refresh', user: { id: fixture.guardianId } } }, error: null });
  expect(await pending).toBeNull();
  expect(client.getSession()).toBeNull();
});

test('an old stored-session result cannot replace another guardian who just logged in', async () => {
  const client = new CreciendoSupabaseClient();
  let finish!: (value: unknown) => void;
  jest.spyOn(StorageService, 'getItem').mockImplementationOnce(() => new Promise(resolve => { finish = resolve; }) as never);
  const pending = client.restoreSession();
  client.setSession({ ...fixture, guardianId: 'fixture-new-guardian' });
  finish(fixture);
  expect(await pending).toBeNull();
  expect(client.getSession()?.guardianId).toBe('fixture-new-guardian');
});
