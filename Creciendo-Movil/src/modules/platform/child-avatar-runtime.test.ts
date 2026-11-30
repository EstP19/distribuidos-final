import { uploadPrivateChildAvatar, getChildAvatarResolver } from './child-avatar-runtime';
import * as FileSystem from 'expo-file-system/legacy';

const guardianId = '00000000-0000-4000-8000-000000000001';
const childId = '00000000-0000-4000-8000-000000000011';
const careSpaceId = '00000000-0000-4000-8000-000000000010';
let mockActor: string | undefined;
const mockRpc = jest.fn();
const mockSign = jest.fn();
const mockList = jest.fn();
jest.mock('./supabase-client', () => ({ getSupabaseClient: () => ({
  getSession: () => mockActor ? { guardianId: mockActor, accessToken: 'fixture-token' } : null,
  getUrl: () => 'https://storage.example.invalid', getAnonKey: () => 'fixture-public-key', onAuthStateChange: jest.fn(),
}) }));
jest.mock('@supabase/supabase-js', () => ({ createClient: () => ({ rpc: mockRpc, storage: { from: () => ({ list: mockList, createSignedUrl: mockSign }) } }) }));
jest.mock('expo-crypto', () => ({ randomUUID: () => 'opaque-fixture' }));
jest.mock('expo-file-system/legacy', () => ({ uploadAsync: jest.fn(), FileSystemUploadType: { BINARY_CONTENT: 0 } }));

beforeEach(() => {
  mockActor = guardianId;
  mockRpc.mockResolvedValue({ data: [{ child_id: childId, care_space_id: careSpaceId }], error: null });
  mockList.mockResolvedValue({ data: [], error: null });
  mockSign.mockImplementation(async (path: string) => ({ data: { signedUrl: `https://storage.example.invalid/storage/v1/object/sign/avatars/${path}?token=fixture` }, error: null }));
  jest.mocked(FileSystem.uploadAsync).mockResolvedValue({ status: 200, body: '', headers: {}, mimeType: null });
  getChildAvatarResolver().clear();
});

test('uploads a private scoped object and returns a real signed URL only after remote confirmation', async () => {
  const result = await uploadPrivateChildAvatar('file:///fixture/photo.png', childId);
  expect(result).toContain('/object/sign/avatars/');
  expect(mockRpc).toHaveBeenCalledWith('resolve_authorized_child_scope', { p_child_id: childId, p_required_permissions: ['manage_documents'] });
  expect(FileSystem.uploadAsync).toHaveBeenCalledWith(`https://storage.example.invalid/storage/v1/object/avatars/${guardianId}/${childId}/opaque-fixture.png`, 'file:///fixture/photo.png', expect.objectContaining({ httpMethod: 'POST', headers: expect.objectContaining({ 'Content-Type': 'image/png', 'x-upsert': 'false' }) }));
  expect(mockSign).toHaveBeenCalledWith(`${guardianId}/${childId}/opaque-fixture.png`, 120);
});

test('permission denial prevents upload and remote failure never returns a local photo as saved', async () => {
  mockRpc.mockResolvedValueOnce({ data: [], error: null });
  expect(await uploadPrivateChildAvatar('file:///fixture/photo.png', childId)).toBeNull();
  expect(FileSystem.uploadAsync).not.toHaveBeenCalled();
  jest.mocked(FileSystem.uploadAsync).mockResolvedValueOnce({ status: 403, body: '', headers: {}, mimeType: null });
  expect(await uploadPrivateChildAvatar('file:///fixture/photo.png', childId)).toBeNull();
  expect(mockSign).not.toHaveBeenCalled();
});

test('a late upload cannot resolve a photo into a different session', async () => {
  jest.mocked(FileSystem.uploadAsync).mockImplementationOnce(async () => {
    mockActor = undefined;
    return { status: 200, body: '', headers: {}, mimeType: null };
  });
  expect(await uploadPrivateChildAvatar('file:///fixture/photo.png', childId)).toBeNull();
  expect(mockSign).not.toHaveBeenCalled();
});
