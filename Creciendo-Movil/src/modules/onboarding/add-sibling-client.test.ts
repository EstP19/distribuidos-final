import { CreciendoAddSiblingClient } from './add-sibling-client';
import { getSupabaseClient, resetSupabaseClientInstance } from '../platform/supabase-client';
import { ADD_SIBLING_CONTRACT_VERSION, type SiblingDraftPayload } from './add-sibling-flow';

const draft: SiblingDraftPayload = {
  contractVersion: ADD_SIBLING_CONTRACT_VERSION,
  existingCareSpaceId: '11111111-1111-4111-8111-111111111111',
  childFirstName: 'Ana', birthDate: '2024-04-12', referenceSex: 'female', isPremature: false,
  allergies: [], countryOfCare: 'CO', timezone: 'America/Bogota', updatedAt: '2026-09-02T00:00:00.000Z',
};

describe('add-sibling-client module', () => {
  beforeEach(() => {
    resetSupabaseClientInstance();
    getSupabaseClient().setSession({ accessToken: 'token', refreshToken: 'refresh', expiresAt: Date.now() + 3_600_000, guardianId: 'guardian-1' });
  });

  afterEach(() => getSupabaseClient().setSession(null));

  test('sends the scoped child command with the required care context', async () => {
    const post = jest.fn().mockResolvedValue({ contractVersion: 'add-child.v1', status: 'created', careSpaceId: draft.existingCareSpaceId, childId: '22222222-2222-4222-8222-222222222222', resourceVersion: 1 });
    const result = await new CreciendoAddSiblingClient({ post }).create(draft, 'sibling-key');
    expect(result.status).toBe('success');
    expect(post).toHaveBeenCalledWith('/creciendo/v1/children', expect.objectContaining({ contractVersion: 'add-child.v1', careSpaceId: draft.existingCareSpaceId, child: expect.objectContaining({ countryOfCare: 'CO', timezone: 'America/Bogota' }) }), expect.objectContaining({ token: 'token', idempotencyKey: 'sibling-key' }));
  });

  test('rejects a draft with an empty care timezone before transport', async () => {
    const post = jest.fn();
    const result = await new CreciendoAddSiblingClient({ post }).create({ ...draft, timezone: '' }, 'sibling-key');
    expect(result).toMatchObject({ status: 'error', code: 'INVALID_DRAFT' });
    expect(post).not.toHaveBeenCalled();
  });

  test('sends confirmed birth dimensions with the sibling request',async()=>{
    const post=jest.fn().mockResolvedValue({contractVersion:'add-child.v1',status:'created',careSpaceId:draft.existingCareSpaceId,childId:'22222222-2222-4222-8222-222222222222',resourceVersion:1});
    expect((await new CreciendoAddSiblingClient({post}).create({...draft,birthLengthCm:50.25,birthHeadCircumferenceCm:34.5},'sibling-dimensions')).status).toBe('success');
    expect(post.mock.calls[0][1].child).toEqual(expect.objectContaining({birthLengthCm:50.25,birthHeadCircumferenceCm:34.5}));
  });

  test('does not record the no-allergies option as an allergy', async () => {
    const post = jest.fn().mockResolvedValue({ contractVersion: 'add-child.v1', status: 'created', careSpaceId: draft.existingCareSpaceId, childId: '22222222-2222-4222-8222-222222222222', resourceVersion: 1 });
    await new CreciendoAddSiblingClient({ post }).create({ ...draft, allergies: ['none'] }, 'sibling-key');
    expect(post.mock.calls[0][1].child.allergies).toEqual([]);
  });

  test('does not accept a created child from another care space', async () => {
    const post = jest.fn().mockResolvedValue({ contractVersion: 'add-child.v1', status: 'created', careSpaceId: '33333333-3333-4333-8333-333333333333', childId: '22222222-2222-4222-8222-222222222222', resourceVersion: 1 });
    expect(await new CreciendoAddSiblingClient({ post }).create(draft, 'sibling-key')).toMatchObject({ status: 'error', code: 'SERVICE_UNAVAILABLE' });
  });

  test('does not submit when renewing the session changes guardians', async () => {
    const client = getSupabaseClient();
    const restore = jest.spyOn(client, 'restoreSession').mockResolvedValue({ accessToken: 'foreign', refreshToken: 'foreign', guardianId: 'another-guardian', expiresAt: Date.now() + 3_600_000 });
    try {
      const post = jest.fn();
      expect(await new CreciendoAddSiblingClient({ post }).create(draft, 'sibling-key')).toMatchObject({ status: 'error', code: 'UNAUTHORIZED' });
      expect(post).not.toHaveBeenCalled();
    } finally { restore.mockRestore(); }
  });
});
