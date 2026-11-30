import { getSupabaseClient, resetSupabaseClientInstance, checkGuardianHasChildrenInSupabase, getActiveChild, setActiveChild } from './supabase-client';
beforeEach(() => { resetSupabaseClientInstance(); setActiveChild(null); });
test.each(['logout', 'guardian change'])('a child lookup finishing after %s cannot restore the former child', async mode => {
  const client = getSupabaseClient();
  client.setSession({ guardianId: 'fixture-guardian', accessToken: 'fixture-access', refreshToken: 'fixture-refresh', expiresAt: Date.now() + 3600000 });
  let finish!: (data: any) => void;
  const payload = new Promise(resolve => { finish = resolve; });
  const fetch = jest.spyOn(globalThis, 'fetch').mockResolvedValue({ ok: true, status: 200, json: () => payload } as Response);
  try {
    const pending = checkGuardianHasChildrenInSupabase();
    await Promise.resolve();
    client.clearSession();
    const nextChild = { childId: 'next-child', name: 'Next fixture', birthDate: '2026-01-01', careSpaceId: 'next-space', careSpaceName: 'Next fixture family' };
    if (mode === 'guardian change') {
      client.setSession({ guardianId: 'next-guardian', accessToken: 'next-access', refreshToken: 'next-refresh', expiresAt: Date.now() + 3600000 });
      setActiveChild(nextChild);
    }
    finish([{ id: 'fixture-child', given_names: 'Fixture', date_of_birth: '2026-01-01', care_space_id: 'fixture-space' }]);
    expect(await pending).toBe('UNAUTHORIZED');
    expect(getActiveChild()).toEqual(mode === 'guardian change' ? nextChild : null);
  } finally { fetch.mockRestore(); }
});
