import { CreciendoHttpClient, type HttpRequestOptions } from './http-client';

interface DeletionTransport { post<T>(path: string, body?: unknown, options?: HttpRequestOptions): Promise<T> }
export interface AccountDeletionReceipt {
  version: 'account-deletion.v1';
  status: 'queued';
  requestId: string;
  accessRevoked: true;
}

export async function requestAccountDeletion(input: {
  accessToken: string; idempotencyKey: string; transport?: DeletionTransport;
}): Promise<AccountDeletionReceipt> {
  const value = await (input.transport ?? new CreciendoHttpClient()).post<unknown>('/creciendo/v1/account/deletion',
    { version: 'account-deletion.v1', confirmed: true },
    { token: input.accessToken, idempotencyKey: input.idempotencyKey });
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error('INVALID_DELETION_RECEIPT');
  const receipt = value as Record<string, unknown>;
  if (Object.keys(receipt).some((key) => !['version', 'status', 'requestId', 'accessRevoked'].includes(key))
    || receipt.version !== 'account-deletion.v1' || receipt.status !== 'queued' || receipt.accessRevoked !== true
    || typeof receipt.requestId !== 'string' || !/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/iu.test(receipt.requestId)) throw new Error('INVALID_DELETION_RECEIPT');
  return receipt as unknown as AccountDeletionReceipt;
}
