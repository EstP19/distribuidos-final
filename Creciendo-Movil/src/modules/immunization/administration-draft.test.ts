import { createVaccineAdministrationDraft } from './administration-draft';

const request = {
  childId: 'child-1', careSpaceId: 'space-1', vaccineCode: 'BCG', doseNumber: 1,
  administeredAt: '2026-08-01T10:00:00Z', source: 'GUARDIAN_DECLARATION' as const,
};
const session = { accessToken: 'token', refreshToken: 'refresh', expiresAt: 0, guardianId: 'guardian-1' };
const activeChild = { childId: 'child-1', careSpaceId: 'space-1', contextToken: 'context', name: 'Child', birthDate: '2025-01-01', careSpaceName: 'Space' };
const key = `draft_vaccine_administration:${'a'.repeat(64)}`;

describe('createVaccineAdministrationDraft', () => {
  test('sends the declaration to the authenticated draft endpoint and returns the backend id', async () => {
    const post = jest.fn(async () => ({
      version: 'creciendo.immunization.draft.v1', requestId: 'request-1', outcome: 'created', draftId: 'draft-1',
      expiresAt: '2026-08-01T10:05:00.000Z', confirmationRequired: true,
    }));
    const result = await createVaccineAdministrationDraft(request, {
      idempotencyKey: key,
      getSession: () => session,
      getActiveChild: () => activeChild,
    }, { post } as never);
    expect(result).toMatchObject({ status: 'success', response: { draftId: 'draft-1' } });
    expect(post).toHaveBeenCalledWith('/creciendo/v1/immunization/administration-drafts', expect.objectContaining({ productIdentifier: 'BCG', doseLabel: 'D1' }), expect.objectContaining({ idempotencyKey: key, token: 'token', headers: { 'X-Child-Context': 'context' } }));
  });

  test('rejects a missing draft idempotency key before network access', async () => {
    const post = jest.fn();
    const result = await createVaccineAdministrationDraft(request, { idempotencyKey: 'bad', getSession: () => session, getActiveChild: () => activeChild }, { post } as never);
    expect(result).toMatchObject({ status: 'error', code: 'INVALID_INPUT' });
    expect(post).not.toHaveBeenCalled();
  });
});
