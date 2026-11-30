import { submitOnboarding } from './onboarding-submit';
import { getSupabaseClient } from '../platform/supabase-client';
import { OnboardingFormState } from './onboarding-draft-store';

const draft = {
  version: 1,
  guardianId: 'local-only',
  countryOfCare: 'US' as const,
  timezone: 'America/New_York',
  privacyConsentAccepted: true,
  careSpaceOption: 'create' as const,
  careSpaceName: 'Casa',
  childFirstName: 'Leo',
  birthDate: '2024-01-01',
  referenceSex: 'male' as const,
  isPremature: false,
  allergies: [],
  relationshipToChild: 'guardian',
  updatedAt: '2026-08-23T00:00:00.000Z',
};

describe('onboarding HTTP boundary', () => {
  test('sends both confirmed birth dimensions to persistence', async () => {
    const post = jest.fn().mockResolvedValue({ contractVersion: 'onboarding.v1', status: 'created', careSpaceId: '11111111-1111-4111-8111-111111111111', childId: '22222222-2222-4222-8222-222222222222', resourceVersion: 1 });
    await submitOnboarding({ draftPayload: { ...draft, birthLengthCm: 49.5, birthHeadCircumferenceCm: 34.2 }, httpClient: { post } });
    expect(post.mock.calls[0][1].child).toMatchObject({ birthLengthCm: 49.5, birthHeadCircumferenceCm: 34.2 });
  });
  beforeEach(() => {
    getSupabaseClient().setSession({
      accessToken: 'jwt-access-token',
      refreshToken: 'refresh-token',
      expiresAt: Date.now() + 3_600_000,
      guardianId: 'local-only',
    });
  });

  afterEach(() => getSupabaseClient().setSession(null));

  test('rejects a malformed success response instead of reporting persistence', async () => {
    const result = await submitOnboarding({
      draftPayload: draft,
      idempotencyKey: 'malformed-response',
      httpClient: { post: jest.fn().mockResolvedValue({ status: 'created', careSpaceId: 'not-a-uuid' }) },
    });

    expect(result).toMatchObject({ status: 'error', code: 'MALFORMED_RESPONSE' });
  });

  test('maps only the allowlisted backend error to a safe mobile error', async () => {
    const result = await submitOnboarding({
      draftPayload: draft,
      idempotencyKey: 'existing-onboarding',
      httpClient: {
        post: jest.fn().mockRejectedValue({
          code: 'ONBOARDING_ALREADY_EXISTS',
          message: 'raw database details must not escape',
        }),
      },
    });

    expect(result).toMatchObject({ status: 'error', code: 'ONBOARDING_ALREADY_EXISTS' });
    expect(result).not.toHaveProperty('message', expect.stringContaining('raw database'));
  });

  test('returns pending for a transport-uncertain failure and preserves the retry key', async () => {
    const result = await submitOnboarding({
      draftPayload: draft,
      idempotencyKey: 'network-retry',
      httpClient: {
        post: jest.fn().mockRejectedValue({ code: 'NETWORK_ERROR', message: 'private transport details' }),
      },
    });

    expect(result).toMatchObject({ status: 'pending', code: 'NETWORK_ERROR', idempotencyKey: 'network-retry' });
    expect(result).not.toHaveProperty('message', expect.stringContaining('private transport'));
  });

  test('maps the current draft-store form shape to the versioned request', async () => {
    const formDraft: OnboardingFormState = {
      consentsAccepted: true,
      privacyAccepted: true,
      careSpaceName: 'Casa',
      relationshipToChild: 'Madre',
      childName: 'Leo García',
      familyNames: 'López',
      preferredName: 'Leo',
      birthDate: '2024-01-01',
      timeOfBirth: '14:35',
      birthTimeZone: 'America/New_York',
      referenceSex: 'male',
      isPremature: false,
      gestationalAgeWeeks: null,
      gestationalAgeDays: null,
      birthWeightGrams: 3250,
      allergies: ['none'],
      country: 'US',
      timezone: 'America/New_York',
    };
    const post = jest.fn().mockResolvedValue({
      contractVersion: 'onboarding.v1',
      status: 'created',
      careSpaceId: '11111111-1111-0000-0000-111111111111',
      childId: '22222222-2222-0000-0000-222222222222',
      resourceVersion: 1,
    });

    const result = await submitOnboarding({ draftPayload: formDraft, idempotencyKey: 'form-shape', httpClient: { post } });

    expect(result).toMatchObject({ status: 'created' });
    expect(post.mock.calls[0][1]).toEqual({
      contractVersion: 'onboarding.v1',
      idempotencyKey: 'form-shape',
      careSpace: { name: 'Casa' },
      child: {
        givenNames: 'Leo García',
        familyNames: 'López',
        preferredName: 'Leo',
        birthDate: '2024-01-01',
        timeOfBirth: '14:35',
        birthTimeZone: 'America/New_York',
        referenceSex: 'male',
        countryOfCare: 'US',
        timezone: 'America/New_York',
        isPremature: false,
        gestationalAgeWeeks: null,
        gestationalAgeDays: null,
        birthWeightGrams: 3250,
        allergies: [],
      },
      guardianRelationship: 'mother',
      privacyConsentAccepted: true,
    });
  });

  test('reuses an automatically created key when the same intent is retried', async () => {
    const post = jest.fn()
      .mockRejectedValueOnce({ code: 'NETWORK_ERROR', message: 'private transport details' })
      .mockResolvedValueOnce({
        contractVersion: 'onboarding.v1',
        status: 'created',
        careSpaceId: '11111111-1111-4111-8111-111111111111',
        childId: '22222222-2222-4222-8222-222222222222',
        resourceVersion: 1,
      });

    const first = await submitOnboarding({ draftPayload: draft, httpClient: { post } });
    const second = await submitOnboarding({ draftPayload: draft, httpClient: { post } });

    expect(first.status).toBe('pending');
    expect(second.status).toBe('created');
    expect(post.mock.calls[0][1].idempotencyKey).toBe(post.mock.calls[1][1].idempotencyKey);
    expect(post.mock.calls[0][2].idempotencyKey).toBe(post.mock.calls[1][2].idempotencyKey);
  });

  test('treats an untyped transport Error as a pending network failure', async () => {
    const result = await submitOnboarding({
      draftPayload: draft,
      idempotencyKey: 'plain-error-network',
      httpClient: {
        post: jest.fn().mockRejectedValue(new Error('private network details')),
      },
    });

    expect(result).toMatchObject({ status: 'pending', code: 'NETWORK_ERROR' });
    expect(result).not.toHaveProperty('message', expect.stringContaining('private network'));
  });

  test('rejects birth weights outside the persisted database range', async () => {
    await expect(submitOnboarding({
      draftPayload: { ...draft, birthWeightGrams: 199 },
      idempotencyKey: 'weight-too-low',
      httpClient: { post: jest.fn() },
    })).resolves.toMatchObject({ status: 'error', code: 'INVALID_DRAFT' });

    await expect(submitOnboarding({
      draftPayload: { ...draft, birthWeightGrams: 8001 },
      idempotencyKey: 'weight-too-high',
      httpClient: { post: jest.fn() },
    })).resolves.toMatchObject({ status: 'error', code: 'INVALID_DRAFT' });
  });
});
