import { requestAccountDeletion } from './account-deletion-client';

test('requires a real queued receipt with access revocation before reporting success', async () => {
  const post = jest.fn().mockResolvedValue({ success: true });
  await expect(requestAccountDeletion({ accessToken: 'test-token', idempotencyKey: 'delete-test', transport: { post } })).rejects.toThrow('INVALID_DELETION_RECEIPT');
  post.mockResolvedValue({ version: 'account-deletion.v1', status: 'queued', requestId: '00000000-0000-4000-8000-000000000001', accessRevoked: true });
  await expect(requestAccountDeletion({ accessToken: 'test-token', idempotencyKey: 'delete-test', transport: { post } })).resolves.toMatchObject({ status: 'queued', accessRevoked: true });
  expect(post).toHaveBeenLastCalledWith('/creciendo/v1/account/deletion', { version: 'account-deletion.v1', confirmed: true }, expect.objectContaining({ token: 'test-token', idempotencyKey: 'delete-test' }));
});

test('does not hide a network or authorization failure behind local success', async () => {
  const post = jest.fn().mockRejectedValue(new Error('NETWORK_ERROR'));
  await expect(requestAccountDeletion({ accessToken: 'test-token', idempotencyKey: 'same-retry', transport: { post } })).rejects.toThrow('NETWORK_ERROR');
});
