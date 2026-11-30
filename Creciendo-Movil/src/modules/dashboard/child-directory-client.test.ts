import { CreciendoChildDirectoryClient } from './child-directory-client';
import { getSupabaseClient, resetSupabaseClientInstance } from '../platform/supabase-client';

const directory = {
  version: 'creciendo.directory.v1', requestId: 'directory-test', careSpaces: [{ careSpaceId: '00000000-0000-4000-8000-000000000010', name: 'Casa', countryOfCare: 'CO', timeZone: 'America/Bogota', children: [{ childId: '00000000-0000-4000-8000-000000000011', displayName: 'A', birthDate: '2020-01-02', countryOfCare: 'CO', timeZone: 'America/Bogota' }] }],
};

describe('child-directory-client module', () => {
  beforeEach(() => { resetSupabaseClientInstance(); getSupabaseClient().setSession({ accessToken: 'token', refreshToken: 'refresh', expiresAt: Date.now() + 60_000, guardianId: '00000000-0000-4000-8000-000000000001' }); });

  test('loads the authorized directory and normalizes items', async () => {
    const get = jest.fn().mockResolvedValue(directory);
    const result = await new CreciendoChildDirectoryClient({ get }).list();
    expect(result).toEqual({ status: 'success', children: [{ childId: '00000000-0000-4000-8000-000000000011', childFirstName: 'A', birthDate: '2020-01-02', careSpaceId: '00000000-0000-4000-8000-000000000010', careSpaceName: 'Casa', countryOfCare: 'CO', timeZone: 'America/Bogota' }] });
    expect(get).toHaveBeenCalledWith('/creciendo/v1/children', expect.objectContaining({ token: 'token' }));
  });

  test('rejects malformed directory data', async () => {
    const result = await new CreciendoChildDirectoryClient({ get: jest.fn().mockResolvedValue({ ...directory, version: 'old' }) }).list();
    expect(result).toMatchObject({ status: 'error', code: 'INVALID_RESPONSE' });
  });
});
