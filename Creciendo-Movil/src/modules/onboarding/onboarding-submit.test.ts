import { getActiveChild, getSupabaseClient } from '../platform/supabase-client';
import { submitOnboarding } from './onboarding-submit';
import { OnboardingDraftPayload } from './onboarding-draft';

const validDraft: OnboardingDraftPayload = {
  version: 1,
  guardianId: 'guardian_local_only',
  countryOfCare: 'CO',
  timezone: 'America/Bogota',
  privacyConsentAccepted: true,
  careSpaceOption: 'create',
  careSpaceName: 'Familia García',
  childFirstName: 'Ana',
  childLastName: 'García',
  birthDate: '2024-04-12',
  referenceSex: 'female',
  isPremature: false,
  allergies: ['none'],
  relationshipToChild: 'mother',
  updatedAt: '2026-08-23T00:00:00.000Z',
};

const response = {
  contractVersion: 'onboarding.v1',
  status: 'created',
  careSpaceId: '11111111-1111-4111-8111-111111111111',
  childId: '22222222-2222-4222-8222-222222222222',
  resourceVersion: 1,
};

const session = {
  accessToken: 'jwt-access-token',
  refreshToken: 'refresh-token',
  expiresAt: Date.now() + 3_600_000,
  guardianId: 'guardian_local_only',
};

describe('onboarding-submit module', () => {
  beforeEach(() => getSupabaseClient().setSession(session));
  afterEach(() => getSupabaseClient().setSession(null));

  test('returns a backend-confirmed created result and maps the exact request', async () => {
    const post = jest.fn().mockResolvedValue(response);

    const result = await submitOnboarding({
      guardianId: 'forged-or-local-only',
      draftPayload: validDraft,
      idempotencyKey: 'onboarding-test-1',
      httpClient: { post },
    });

    expect(result).toMatchObject({
      status: 'created',
      careSpaceId: response.careSpaceId,
      childId: response.childId,
      idempotencyKey: 'onboarding-test-1',
    });
    expect(getActiveChild()).toMatchObject({
      childId: response.childId,
      name: 'Ana',
      birthDate: '2024-04-12',
      careSpaceId: response.careSpaceId,
      careSpaceName: 'Familia García',
    });
    expect(post).toHaveBeenCalledWith(
      '/creciendo/v1/onboarding',
      {
        contractVersion: 'onboarding.v1',
        idempotencyKey: 'onboarding-test-1',
        careSpace: { name: 'Familia García' },
        child: {
          givenNames: 'Ana',
          familyNames: 'García',
          preferredName: null,
          birthDate: '2024-04-12',
          timeOfBirth: null,
          birthTimeZone: null,
          referenceSex: 'female',
          countryOfCare: 'CO',
          timezone: 'America/Bogota',
          isPremature: false,
          gestationalAgeWeeks: null,
          gestationalAgeDays: null,
          birthWeightGrams: null,
          allergies: [],
        },
        guardianRelationship: 'mother',
        privacyConsentAccepted: true,
      },
      expect.objectContaining({ token: 'jwt-access-token', idempotencyKey: 'onboarding-test-1' }),
    );

    const body = post.mock.calls[0][1] as Record<string, unknown>;
    expect(body).not.toHaveProperty('guardianId');
    expect(JSON.stringify(body)).not.toContain('jwt-access-token');
  });

  test('rejects an incomplete draft before making a request', async () => {
    const post = jest.fn();
    const result = await submitOnboarding({
      draftPayload: { ...validDraft, childFirstName: undefined },
      httpClient: { post },
    });

    expect(result).toMatchObject({ status: 'error', code: 'INVALID_DRAFT' });
    expect(post).not.toHaveBeenCalled();
  });

  test('returns UNAUTHORIZED when the current session has no access token', async () => {
    getSupabaseClient().setSession(null);
    const result = await submitOnboarding({ draftPayload: validDraft, httpClient: { post: jest.fn() } });

    expect(result).toMatchObject({ status: 'error', code: 'UNAUTHORIZED' });
  });

  test('keeps the same idempotency key for a retry of the same intent', async () => {
    const post = jest.fn().mockResolvedValue(response);
    const options = { draftPayload: validDraft, idempotencyKey: 'stable-key', httpClient: { post } };

    await submitOnboarding(options);
    await submitOnboarding(options);

    expect(post).toHaveBeenCalledTimes(2);
    expect(post.mock.calls[0][1]).toMatchObject({ idempotencyKey: 'stable-key' });
    expect(post.mock.calls[1][1]).toMatchObject({ idempotencyKey: 'stable-key' });
  });

  test('maps the active onboarding form store shape without adding client identity', async () => {
    const post = jest.fn().mockResolvedValue(response);
    const result = await submitOnboarding({
      draftPayload: {
        consentsAccepted: false,
        privacyAccepted: true,
        careSpaceName: 'Casa',
        relationshipToChild: 'father',
        childName: 'Leo',
        birthDate: '2024-01-01',
        referenceSex: 'male',
        isPremature: false,
        gestationalAgeWeeks: null,
        allergies: [],
        country: 'US',
        timezone: 'America/New_York',
      },
      idempotencyKey: 'form-state-key',
      httpClient: { post },
    });

    expect(result.status).toBe('created');
    expect(post.mock.calls[0][1]).toEqual(expect.objectContaining({ guardianRelationship: 'father' }));
    expect(post.mock.calls[0][1]).not.toHaveProperty('guardianId');
  });

  test('inherits the care timezone for a provided birth time when birth timezone is omitted', async () => {
    const post = jest.fn().mockResolvedValue(response);
    const result = await submitOnboarding({
      draftPayload: {
        ...validDraft,
        timeOfBirth: '14:35',
        birthTimeZone: undefined,
        timezone: 'America/Bogota',
      },
      idempotencyKey: 'birth-timezone-fallback',
      httpClient: { post },
    });

    expect(result.status).toBe('created');
    expect(post.mock.calls[0][1]).toMatchObject({
      child: {
        timeOfBirth: '14:35',
        birthTimeZone: 'America/Bogota',
      },
    });
  });
});
