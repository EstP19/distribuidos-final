import {
  CreciendoOnboardingRecovery,
  OnboardingRecovery,
  type OnboardingRecoveryAction,
  type OnboardingRecoveryContext,
  type OnboardingRecoveryOptions,
} from './onboarding-recovery';
import { OnboardingDraftPayload } from './onboarding-draft';

describe('onboarding-recovery module', () => {
  beforeEach(() => { jest.useFakeTimers({ now: new Date('2026-08-30T12:00:00.000Z') }); });
  afterEach(() => { jest.useRealTimers(); });
  const validDraft: OnboardingDraftPayload = {
    version: 1,
    guardianId: 'guardian_100',
    countryOfCare: 'CO',
    timezone: 'America/Bogota',
    childFirstName: 'Sofia',
    birthDate: '2023-05-14',
    updatedAt: '2026-08-30T11:00:00.000Z',
  };
  const activeContext: OnboardingRecoveryContext = {
    guardianId: 'guardian_100',
    membershipStatus: 'active',
    careSpaceStatus: 'active',
    duplicateChildSuspected: false,
    backendConflict: false,
  };
  const scopedContext: OnboardingRecoveryContext = {
    ...activeContext,
    careSpaceId: 'care-1',
    childId: 'child-1',
  };

  test('evaluates valid fresh draft to resume action', () => {
    const action = CreciendoOnboardingRecovery.evaluateRecovery({
      currentGuardianId: 'guardian_100',
      draftPayload: validDraft,
      context: activeContext,
      phase: 'pre_care_space',
    });

    expect(action.type).toBe('resume');
    if (action.type === 'resume') {
      expect(action.draftPayload.childFirstName).toBe('Sofia');
    }
  });

  test('recovers entered names and both birth dimensions together',()=>{
    const action=CreciendoOnboardingRecovery.evaluateRecovery({currentGuardianId:'guardian_100',draftPayload:{...validDraft,familyNames:'Fixture family',preferredName:'Fixture preferred',birthLengthCm:50.25,birthHeadCircumferenceCm:34.5},context:activeContext,phase:'pre_care_space'});
    expect(action).toMatchObject({type:'resume',draftPayload:{familyNames:'Fixture family',preferredName:'Fixture preferred',birthLengthCm:50.25,birthHeadCircumferenceCm:34.5}});
  });

  test('resets when draft is null or corrupt', () => {
    const action = CreciendoOnboardingRecovery.evaluateRecovery({
      currentGuardianId: 'guardian_100',
      draftPayload: null,
      context: activeContext,
      phase: 'pre_care_space',
    });

    expect(action).toEqual({ type: 'reset', reason: 'CORRUPT_DATA' });
  });

  test('resets when draft belongs to another guardian session', () => {
    const action = CreciendoOnboardingRecovery.evaluateRecovery({
      currentGuardianId: 'guardian_DIFFERENT',
      draftPayload: validDraft,
      context: { ...activeContext, guardianId: 'guardian_DIFFERENT' },
      phase: 'pre_care_space',
    });

    expect(action).toEqual({ type: 'reset', reason: 'EXPIRED_SESSION' });
  });

  test('resets when draft schema version is newer than current app', () => {
    const action = CreciendoOnboardingRecovery.evaluateRecovery({
      currentGuardianId: 'guardian_100',
      draftPayload: { ...validDraft, version: 999 },
      currentAppVersion: 1,
      context: activeContext,
      phase: 'pre_care_space',
    });

    expect(action).toEqual({ type: 'reset', reason: 'SCHEMA_MISMATCH' });
  });

  test('resets when draft is older than maxDraftAgeDays', () => {
    const oldDate = new Date(Date.now() - 40 * 24 * 60 * 60 * 1000).toISOString();
    const action = CreciendoOnboardingRecovery.evaluateRecovery({
      currentGuardianId: 'guardian_100',
      draftPayload: { ...validDraft, updatedAt: oldDate },
      maxDraftAgeDays: 30,
      context: activeContext,
      phase: 'pre_care_space',
    });

    expect(action).toEqual({ type: 'reset', reason: 'EXPIRED_DRAFT' });
  });

  test('rejects an untrusted malformed draft without exposing its contents', () => {
    const action = CreciendoOnboardingRecovery.evaluateRecovery({
      currentGuardianId: 'guardian_100',
      draftPayload: { guardianId: 'guardian_100', childFirstName: 'should-not-leak' },
      context: activeContext,
      phase: 'pre_care_space',
    });

    expect(action).toEqual({ type: 'reset', reason: 'CORRUPT_DATA' });
    expect(JSON.stringify(action)).not.toContain('should-not-leak');
  });

  test('rejects unknown draft fields instead of forwarding them in a resume snapshot', () => {
    const action = CreciendoOnboardingRecovery.evaluateRecovery({
      currentGuardianId: 'guardian_100',
      draftPayload: { ...validDraft, unexpected: 'should-not-forward' } as unknown,
      context: activeContext,
      phase: 'pre_care_space',
    });

    expect(action).toEqual({ type: 'reset', reason: 'CORRUPT_DATA' });
    expect(JSON.stringify(action)).not.toContain('should-not-forward');
  });

  test('returns an immutable snapshot when resuming a valid draft', () => {
    const input = { ...validDraft, allergies: ['none'] };
    const action = CreciendoOnboardingRecovery.evaluateRecovery({
      currentGuardianId: 'guardian_100',
      draftPayload: input,
      now: '2026-08-30T12:00:00.000Z',
      context: activeContext,
      phase: 'pre_care_space',
    });

    expect(action.type).toBe('resume');
    if (action.type === 'resume') {
      expect(action.draftPayload).not.toBe(input);
      expect(Object.isFrozen(action.draftPayload)).toBe(true);
      expect(Object.isFrozen(action.draftPayload.allergies)).toBe(true);
      expect(action.draftPayload.allergies).toEqual(['none']);
    }
  });

  test.each([
    ['MEMBERSHIP_REVOKED', 'MEMBERSHIP_REVOKED'],
    ['CARE_SPACE_DELETED', 'CARE_SPACE_DELETED'],
    ['DUPLICATE_CHILD', 'DUPLICATE_CHILD'],
    ['BACKEND_CONFLICT', 'BACKEND_CONFLICT'],
  ] as const)('returns conflict action %s without resuming the draft', (conflictType, expectedConflict) => {
    const action = CreciendoOnboardingRecovery.evaluateRecovery({
      currentGuardianId: 'guardian_100',
      draftPayload: validDraft,
      now: '2026-08-30T12:00:00.000Z',
      context: {
        guardianId: 'guardian_100',
        membershipStatus: conflictType === 'MEMBERSHIP_REVOKED' ? 'revoked' : 'active',
        careSpaceStatus: conflictType === 'CARE_SPACE_DELETED' ? 'deleted' : 'active',
        duplicateChildSuspected: conflictType === 'DUPLICATE_CHILD',
        backendConflict: conflictType === 'BACKEND_CONFLICT',
      },
      phase: 'pre_care_space',
    });

    expect(action).toEqual({ type: 'resolve_conflict', conflictType: expectedConflict });
  });

  test('prioritizes authorization conflict over duplicate suspicion', () => {
    const action = CreciendoOnboardingRecovery.evaluateRecovery({
      currentGuardianId: 'guardian_100',
      draftPayload: validDraft,
      context: {
        guardianId: 'guardian_100',
        membershipStatus: 'revoked',
        careSpaceStatus: 'active',
        duplicateChildSuspected: true,
        backendConflict: false,
      },
      phase: 'pre_care_space',
    });

    expect(action).toEqual({ type: 'resolve_conflict', conflictType: 'MEMBERSHIP_REVOKED' });
  });

  test('fails closed for an incomplete reconciliation context and a future draft timestamp', () => {
    expect(CreciendoOnboardingRecovery.evaluateRecovery({
      currentGuardianId: 'guardian_100',
      draftPayload: validDraft,
      context: { membershipStatus: 'active' } as OnboardingRecoveryContext,
      phase: 'pre_care_space',
    })).toEqual({ type: 'reset', reason: 'CORRUPT_DATA' });

    expect(CreciendoOnboardingRecovery.evaluateRecovery({
      currentGuardianId: 'guardian_100',
      draftPayload: { ...validDraft, updatedAt: '2026-08-30T13:00:00.000Z' },
      now: '2026-08-30T12:00:00.000Z',
      context: activeContext,
      phase: 'pre_care_space',
    })).toEqual({ type: 'reset', reason: 'CORRUPT_DATA' });
  });

  test.each([
    '2026-02-30T11:00:00.000Z',
    '2026-08-30T11:00:00Z',
    'not-a-timestamp',
  ])('rejects malformed draft timestamp %s', (updatedAt) => {
    expect(CreciendoOnboardingRecovery.evaluateRecovery({
      currentGuardianId: 'guardian_100',
      draftPayload: { ...validDraft, updatedAt },
      context: activeContext,
      phase: 'pre_care_space',
    })).toEqual({ type: 'reset', reason: 'CORRUPT_DATA' });
  });

  test('rejects malformed evaluation time before changing state', () => {
    expect(CreciendoOnboardingRecovery.evaluateRecovery({
      currentGuardianId: 'guardian_100',
      draftPayload: validDraft,
      now: '2026-08-30T12:00:00Z',
      context: activeContext,
      phase: 'pre_care_space',
    })).toEqual({ type: 'reset', reason: 'CORRUPT_DATA' });
  });

  test('coordinates pending, completion, cancellation, stale responses, and scoped cleanup', () => {
    const recovery = new OnboardingRecovery();
    const options: OnboardingRecoveryOptions = {
      currentGuardianId: 'guardian_100',
      draftPayload: validDraft,
      now: '2026-08-30T12:00:00.000Z',
      scope: { guardianId: 'guardian_100', careSpaceId: 'care-1', childId: 'child-1' },
      context: scopedContext,
      phase: 'scoped',
    };

    const first = recovery.start(options);
    expect(first.status).toBe('pending');
    if (first.status !== 'pending') return;

    const second = recovery.start(options);
    expect(recovery.complete(first.operationId)).toMatchObject({
      status: 'error',
      code: 'STALE',
      canRetry: false,
    });

    if (second.status !== 'pending') return;
    expect(recovery.cancel(second.operationId)).toMatchObject({ status: 'cancelled' });

    const third = recovery.start(options);
    if (third.status !== 'pending') return;
    expect(recovery.complete(third.operationId)).toMatchObject({
      status: 'error',
      code: 'UNAUTHORIZED',
      canRetry: false,
    });

    const fourth = recovery.start(options);
    if (fourth.status !== 'pending') return;
    expect(recovery.complete(fourth.operationId, { guardianId: 'other', careSpaceId: 'care-1', childId: 'child-1' })).toMatchObject({
      status: 'error',
      code: 'UNAUTHORIZED',
      canRetry: false,
    });
  });

  test('keeps retryable failure pending for retry and rejects permanent failure', () => {
    const recovery = new OnboardingRecovery();
    const options: OnboardingRecoveryOptions = { currentGuardianId: 'guardian_100', draftPayload: validDraft, context: activeContext, phase: 'pre_care_space' };
    const pending = recovery.start(options);
    if (pending.status !== 'pending') throw new Error('Expected pending recovery');

    expect(recovery.fail(pending.operationId, 'OFFLINE')).toMatchObject({
      status: 'error',
      code: 'OFFLINE',
      canRetry: true,
    });
    const retried = recovery.retry(pending.operationId, options);
    expect(retried.status).toBe('pending');

    if (retried.status !== 'pending') return;
    expect(recovery.fail(retried.operationId, 'PERMANENT')).toMatchObject({
      status: 'error',
      code: 'PERMANENT',
      canRetry: false,
    });
    expect(recovery.retry(retried.operationId, options)).toMatchObject({
      status: 'error',
      code: 'STALE',
      canRetry: false,
    });
  });

  test.each(['NETWORK_ERROR', 'SERVICE_UNAVAILABLE'] as const)('marks %s as retryable', (code) => {
    const recovery = new OnboardingRecovery();
    const pending = recovery.start({ currentGuardianId: 'guardian_100', draftPayload: validDraft, context: activeContext, phase: 'pre_care_space' });
    if (pending.status !== 'pending') throw new Error('Expected pending recovery');

    expect(recovery.fail(pending.operationId, code)).toMatchObject({
      status: 'error',
      code,
      canRetry: true,
    });
  });

  test('allows explicitly pre-care-space recovery only when no child scope exists', () => {
    const recovery = new OnboardingRecovery();
    const pending = recovery.start({ currentGuardianId: 'guardian_100', draftPayload: validDraft, context: activeContext, phase: 'pre_care_space' });
    if (pending.status !== 'pending') throw new Error('Expected pending recovery');

    expect(recovery.complete(pending.operationId)).toMatchObject({ status: 'completed' });
  });

  test('does not activate an operation when the authorization context is missing', () => {
    const recovery = new OnboardingRecovery();
    const result = recovery.start({
      currentGuardianId: 'guardian_100',
      draftPayload: validDraft,
      context: undefined as unknown as OnboardingRecoveryContext,
      phase: 'pre_care_space',
    });

    expect(result).toMatchObject({ status: 'error', code: 'PERMANENT', canRetry: false });
    expect(recovery.complete(result.operationId)).toMatchObject({ status: 'error', code: 'STALE' });
  });

  test('rejects malformed scoped authorization without activating it', () => {
    const recovery = new OnboardingRecovery();
    const result = recovery.start({
      currentGuardianId: 'guardian_100',
      draftPayload: validDraft,
      context: { ...scopedContext, childId: undefined } as unknown as OnboardingRecoveryContext,
      scope: { guardianId: 'guardian_100', careSpaceId: 'care-1', childId: 'child-1' },
      phase: 'scoped',
    });

    expect(result).toMatchObject({ status: 'error', code: 'PERMANENT', canRetry: false });
    expect(recovery.complete(result.operationId)).toMatchObject({ status: 'error', code: 'STALE' });
  });

  test('clears a retryable operation when its scope changes', () => {
    const recovery = new OnboardingRecovery();
    const options: OnboardingRecoveryOptions = {
      currentGuardianId: 'guardian_100',
      draftPayload: validDraft,
      scope: { guardianId: 'guardian_100', careSpaceId: 'care-1', childId: 'child-1' },
      context: scopedContext,
      phase: 'scoped',
    };
    const pending = recovery.start(options);
    if (pending.status !== 'pending') throw new Error('Expected pending recovery');

    recovery.fail(pending.operationId, 'OFFLINE');
    expect(recovery.retry(pending.operationId, {
      ...options,
      scope: { ...options.scope!, childId: 'child-2' },
    })).toMatchObject({ status: 'error', code: 'UNAUTHORIZED', canRetry: false });
    expect(recovery.retry(pending.operationId, options)).toMatchObject({ status: 'error', code: 'STALE', canRetry: false });
  });

  test('rejects double completion and cancellation as stale', () => {
    const recovery = new OnboardingRecovery();
    const pending = recovery.start({ currentGuardianId: 'guardian_100', draftPayload: validDraft, context: activeContext, phase: 'pre_care_space' });
    if (pending.status !== 'pending') throw new Error('Expected pending recovery');

    expect(recovery.complete(pending.operationId)).toMatchObject({ status: 'completed' });
    expect(recovery.complete(pending.operationId)).toMatchObject({ status: 'error', code: 'STALE' });
    expect(recovery.cancel(pending.operationId)).toMatchObject({ status: 'error', code: 'STALE' });
  });

  test('keeps legacy evaluator output shape for consumers', () => {
    const action: OnboardingRecoveryAction = CreciendoOnboardingRecovery.evaluateRecovery({
      currentGuardianId: 'guardian_100',
      draftPayload: validDraft,
      context: activeContext,
      phase: 'pre_care_space',
    });

    expect(action.type).toBe('resume');
  });
});
