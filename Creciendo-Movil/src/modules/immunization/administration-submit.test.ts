import { submitVaccineAdministration } from './administration-submit';
import { VaccineAdministrationSubmitRequest } from './immunization-contracts';

const sampleRequest: VaccineAdministrationSubmitRequest = {
  childId: '11111111-1111-4111-8111-111111111111',
  careSpaceId: '22222222-2222-4222-8222-222222222222',
  vaccineCode: 'PENTA',
  doseNumber: 1,
  administeredAt: '2026-02-01T10:00:00Z',
  source: 'GUARDIAN_DECLARATION',
  evidenceDraftId: 'draft_penta_1',
};

const session = {
  accessToken: 'access-token',
  refreshToken: 'refresh-token',
  expiresAt: 1_800_000_000,
  guardianId: '33333333-3333-4333-8333-333333333333',
};

const activeChild = {
  childId: sampleRequest.childId,
  name: 'Ana',
  birthDate: '2024-01-01',
  careSpaceName: 'Familia',
  careSpaceId: sampleRequest.careSpaceId,
  contextToken: 'child-context-token',
};

const validIdempotencyKey = `admin:${'a'.repeat(64)}`;

function dependencies() {
  return {
    getSession: () => session,
    getActiveChild: () => activeChild,
  };
}

function validAdministrationResponse() {
  return {
    version: 'creciendo.immunization.v1',
    requestId: 'req_admin_1',
    outcome: 'created',
    administeredOn: '2026-02-01',
    country: 'CO',
    productCode: 'PENTA',
    packageVersion: 'co-pai-2026.1',
    algorithmId: 'vaccination-status-2026-1',
    assessments: [],
    sources: [
      {
        label: 'PAI Colombia',
        referenceCode: 'PAI-2026',
        sourceDigest: 'b'.repeat(64),
      },
    ],
  };
}

describe('submitVaccineAdministration', () => {
  test('returns error if guardian confirmation is false', async () => {
    const res = await submitVaccineAdministration(sampleRequest, { confirmedByGuardian: false });

    expect(res.status).toBe('error');
    if (res.status === 'error') {
      expect(res.code).toBe('UNAUTHORIZED');
    }
  });

  test('returns explicit unavailable when no transport is configured', async () => {
    const res = await submitVaccineAdministration(
      sampleRequest,
      { confirmedByGuardian: true, idempotencyKey: validIdempotencyKey, ...dependencies() }
    );

    expect(res).toEqual({
      status: 'error',
      code: 'UNAVAILABLE',
      message: 'El servicio de inmunización no está disponible en este dispositivo.',
    });
  });

  test('rejects a declaration without a confirmed evidence draft', async () => {
    const mockHttpClient: any = { post: jest.fn() };
    const res = await submitVaccineAdministration(
      { ...sampleRequest, evidenceDraftId: undefined },
      { confirmedByGuardian: true, idempotencyKey: validIdempotencyKey, ...dependencies() },
      mockHttpClient
    );

    expect(res.status).toBe('error');
    if (res.status === 'error') {
      expect(res.code).toBe('INVALID_INPUT');
    }
    expect(mockHttpClient.post).not.toHaveBeenCalled();
  });

  test('sends the versioned administration contract with child context', async () => {
    const mockHttpClient: any = {
      post: jest.fn().mockResolvedValue(validAdministrationResponse()),
    };

    const res = await submitVaccineAdministration(
      sampleRequest,
      { confirmedByGuardian: true, idempotencyKey: validIdempotencyKey, ...dependencies() },
      mockHttpClient
    );

    expect(res.status).toBe('success');
    if (res.status === 'success') {
      expect(res.outcome).toBe('created');
      expect(res.response.productCode).toBe('PENTA');
    }
    expect(mockHttpClient.post).toHaveBeenCalledWith(
      '/creciendo/v1/immunization/administrations',
      {
        version: 'creciendo.immunization.v1',
        administeredOn: '2026-02-01',
        productIdentifier: 'PENTA',
        doseLabel: 'D1',
        evidenceDraftId: 'draft_penta_1',
        confirmed: true,
      },
      {
        idempotencyKey: validIdempotencyKey,
        token: 'access-token',
        headers: { 'X-Child-Context': 'child-context-token' },
      }
    );
  });

  test('does not accept an invalid backend response', async () => {
    const mockHttpClient: any = {
      post: jest.fn().mockResolvedValue({ status: 'success' }),
    };

    const res = await submitVaccineAdministration(
      sampleRequest,
      { confirmedByGuardian: true, idempotencyKey: validIdempotencyKey, ...dependencies() },
      mockHttpClient
    );

    expect(res.status).toBe('error');
    if (res.status === 'error') expect(res.code).toBe('INVALID_RESPONSE');
  });

  test('maps backend conflict and unavailability without rewriting the status', async () => {
    const mockHttpClient: any = {
      post: jest
        .fn()
        .mockRejectedValueOnce({ httpStatus: 409, message: 'idempotency conflict' })
        .mockRejectedValueOnce({ httpStatus: 503, message: 'service unavailable' }),
    };

    const first = await submitVaccineAdministration(
      sampleRequest,
      { confirmedByGuardian: true, idempotencyKey: validIdempotencyKey, ...dependencies() },
      mockHttpClient
    );
    const second = await submitVaccineAdministration(
      sampleRequest,
      { confirmedByGuardian: true, idempotencyKey: validIdempotencyKey, ...dependencies() },
      mockHttpClient
    );

    expect(first.status).toBe('error');
    expect(second.status).toBe('error');
    if (first.status === 'error') expect(first.code).toBe('CONFLICT');
    if (second.status === 'error') expect(second.code).toBe('UNAVAILABLE');
  });

  test('blocks a request whose child is not the active child', async () => {
    const mockHttpClient: any = { post: jest.fn() };
    const res = await submitVaccineAdministration(
      { ...sampleRequest, childId: '44444444-4444-4444-8444-444444444444' },
      { confirmedByGuardian: true, idempotencyKey: validIdempotencyKey, ...dependencies() },
      mockHttpClient
    );

    expect(res.status).toBe('error');
    if (res.status === 'error') expect(res.code).toBe('UNAUTHORIZED');
    expect(mockHttpClient.post).not.toHaveBeenCalled();
  });
});
