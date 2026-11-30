import { deleteUserAccountAndAllData, getSupabaseClient, resetSupabaseClientInstance, setActiveChild, getActiveChild } from './supabase-client';
import { StorageService } from '../../services/storage';

const mockRequest = jest.fn();
jest.mock('./account-deletion-client', () => ({ requestAccountDeletion: (...args: unknown[]) => mockRequest(...args) }));
const session = { guardianId: 'test-guardian', accessToken: 'test-token', refreshToken: 'test-refresh', expiresAt: Date.now() + 3600000 };
beforeEach(async () => {
  resetSupabaseClientInstance();
  getSupabaseClient().setSession(session);
  jest.spyOn(getSupabaseClient(), 'restoreSession').mockResolvedValue(session);
  mockRequest.mockReset();
  await StorageService.setItem('deletion-test-marker', 'keep-until-confirmed');
  setActiveChild({ childId: 'test-child', careSpaceId: 'test-space', name: 'Fixture', birthDate: '2025-01-01', careSpaceName: 'Fixture' });
});
afterEach(() => { jest.restoreAllMocks(); getSupabaseClient().setSession(null); });

test('a server failure preserves the signed-in account, active child and local data for retry', async () => {
  mockRequest.mockRejectedValue(new Error('SERVICE_UNAVAILABLE'));
  const clear = jest.spyOn(StorageService, 'clear');
  const result = await deleteUserAccountAndAllData();
  expect(result.success).toBe(false);
  expect(getSupabaseClient().getSession()?.guardianId).toBe(session.guardianId);
  expect(getActiveChild()?.childId).toBe('test-child');
  expect(await StorageService.getItem('deletion-test-marker')).toBe('keep-until-confirmed');
  expect(clear).not.toHaveBeenCalled();
  const key = mockRequest.mock.calls[0][0].idempotencyKey;
  await deleteUserAccountAndAllData();
  expect(mockRequest.mock.calls[1][0].idempotencyKey).toBe(key);
});

test('a late deletion receipt cannot clear a different guardian who signed in meanwhile', async () => {
  mockRequest.mockImplementation(async () => {
    getSupabaseClient().setSession({ ...session, guardianId: 'new-test-guardian' });
    await StorageService.setItem('deletion-test-marker', 'new-guardian-data');
    return { status: 'queued', accessRevoked: true };
  });
  expect((await deleteUserAccountAndAllData()).success).toBe(false);
  expect(getSupabaseClient().getSession()?.guardianId).toBe('new-test-guardian');
  expect(await StorageService.getItem('deletion-test-marker')).toBe('new-guardian-data');
});

test('a confirmed queue receipt clears the old local session and active child', async () => {
  mockRequest.mockResolvedValue({ status: 'queued', accessRevoked: true });
  expect(await deleteUserAccountAndAllData()).toEqual({success:true,status:'queued'});
  expect(getSupabaseClient().getSession()).toBeNull();
  expect(getActiveChild()).toBeNull();
  expect(await StorageService.getItem('deletion-test-marker')).toBeNull();
});

test('a new guardian appearing during local cleanup is not signed out', async () => {
  mockRequest.mockResolvedValue({ status: 'queued', accessRevoked: true });
  jest.spyOn(StorageService,'clear').mockImplementationOnce(async()=>{
    getSupabaseClient().setSession({...session,guardianId:'new-test-guardian'});
    return false;
  });
  expect((await deleteUserAccountAndAllData()).success).toBe(false);
  expect(getSupabaseClient().getSession()?.guardianId).toBe('new-test-guardian');
});
