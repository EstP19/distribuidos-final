import {
  ADD_SIBLING_CONTRACT_VERSION,
  ADD_CHILD_CONTRACT_VERSION,
  AddSiblingFlow,
  CreciendoAddSiblingFlow,
  type AddSiblingFlowResult,
  type ExistingChildContext,
} from './add-sibling-flow';

const scope = {
  guardianId: 'guardian-1',
  careSpaceId: 'cs_existing_99',
  activeChildId: 'child-existing-1',
} as const;

const createdSibling = {
  contractVersion: ADD_CHILD_CONTRACT_VERSION,
  status: 'created' as const,
  careSpaceId: scope.careSpaceId,
  childId: 'child-sibling-2',
  resourceVersion: 2,
};

function reachReview(flow: AddSiblingFlow, premature = false): void {
  flow.updateDraft({
    childFirstName: 'Lucia',
    birthDate: '2024-05-14',
    referenceSex: 'female',
    isPremature: premature,
    allergies: [],
    countryOfCare: 'CO',
    timezone: 'America/Bogota',
  });

  flow.advance();
  flow.advance();
  flow.advance();
  if (premature) flow.advance();
  flow.advance();
  flow.advance();
  flow.advance();
}

describe('add-sibling-flow module', () => {
  test('does not submit until country and care timezone are present', () => {
    const flow = new AddSiblingFlow({ careSpaceId: scope.careSpaceId });
    flow.updateDraft({ childFirstName: 'Ana', birthDate: '2024-04-12', referenceSex: 'female', isPremature: false, allergies: [] });
    flow.advance();
    flow.advance();
    flow.advance();
    flow.advance();
    flow.advance();
    flow.advance();
    expect(flow.getCurrentStep()).toBe('review');
    expect(flow.beginSubmission()).toMatchObject({ status: 'error', code: 'INVALID_DRAFT' });
    flow.updateDraft({ countryOfCare: 'CO', timezone: 'America/Bogota' });
    expect(flow.beginSubmission()).toMatchObject({ status: 'pending' });
  });

  test('starts at child identity without repeating account consent', () => {
    const flow = new AddSiblingFlow(scope);

    expect(flow.getCareSpaceId()).toBe(scope.careSpaceId);
    expect(flow.getCurrentStep()).toBe('child-identity');
    expect(flow.getStatus()).toBe('editing');
    expect(flow.getConsentPolicy()).toEqual({ accountConsentReused: true });
    expect(flow.getDraft()).not.toHaveProperty('privacyConsentAccepted');
    expect(flow.getActiveChild()).toEqual({
      childId: scope.activeChildId,
      careSpaceId: scope.careSpaceId,
    });
  });

  test('keeps the legacy string fixture and public class alias', () => {
    const flow = new CreciendoAddSiblingFlow('cs_existing_99');

    expect(flow.getCareSpaceId()).toBe('cs_existing_99');
    expect(flow.getCurrentStep()).toBe('child-identity');
  });

  test('rejects an invalid care-space context before creating state', () => {
    expect(() => new AddSiblingFlow({ careSpaceId: '   ' })).toThrow(
      'Existing careSpaceId is required for Add Sibling flow.',
    );
  });

  test('navigates through sibling steps and skips gestational age when not premature', () => {
    const flow = new AddSiblingFlow(scope);

    expect(flow.navigateNext(false)).toBe('birth-date');
    expect(flow.navigateNext(false)).toBe('reference-sex');
    expect(flow.navigateNext(false)).toBe('prematurity');
    expect(flow.navigateNext(false)).toBe('allergies');
    expect(flow.navigateNext(false)).toBe('care-context');
    expect(flow.navigateNext(false)).toBe('review');
  });

  test('navigates through gestational age for a premature child', () => {
    const flow = new AddSiblingFlow(scope);

    flow.navigateNext(true);
    flow.navigateNext(true);
    flow.navigateNext(true);
    expect(flow.navigateNext(true)).toBe('gestational-age');
    expect(flow.navigateNext(true)).toBe('allergies');
    expect(flow.navigateNext(true)).toBe('care-context');
    expect(flow.navigateNext(true)).toBe('review');
  });

  test('returns immutable, versioned snapshots and rejects a foreign care-space update', () => {
    const flow = new AddSiblingFlow(scope);
    const result = flow.updateDraft({ childFirstName: 'Lucia', allergies: ['none'] });

    expect(result.status).toBe('ready');
    if (result.status !== 'ready') return;
    expect(result.contractVersion).toBe(ADD_SIBLING_CONTRACT_VERSION);
    expect(result.draft.allergies).toEqual(['none']);
    expect(Object.isFrozen(result.draft)).toBe(true);
    expect(Object.isFrozen(result.draft.allergies)).toBe(true);
    (result.draft as { childFirstName?: string }).childFirstName = 'Changed';
    expect(result.draft.childFirstName).toBe('Lucia');
    expect(flow.getDraft()?.childFirstName).toBe('Lucia');

    const foreign = flow.updateDraft({ existingCareSpaceId: 'cs_other' });
    expect(foreign).toMatchObject({ status: 'error', code: 'FOREIGN_SCOPE' });
    expect(flow.getDraft()?.existingCareSpaceId).toBe(scope.careSpaceId);
  });

  test('validates required sibling data before beginning submission', () => {
    const flow = new AddSiblingFlow(scope);
    flow.advance();
    flow.advance();
    flow.advance();
    flow.advance(false);
    flow.advance(false);
    flow.advance(false);

    expect(flow.beginSubmission()).toMatchObject({
      status: 'error',
      code: 'INVALID_DRAFT',
    });
  });

  test('does not switch the active child before explicit confirmation', () => {
    const flow = new AddSiblingFlow(scope);
    reachReview(flow);

    const started = flow.beginSubmission();
    expect(started.status).toBe('pending');
    if (started.status !== 'pending') return;
    expect(flow.getActiveChild()).toEqual({
      childId: scope.activeChildId,
      careSpaceId: scope.careSpaceId,
    });

    const resolved = flow.resolveSubmission(started.operationId, createdSibling);
    expect(resolved).toMatchObject({ status: 'awaiting_confirmation' });
    expect(flow.getActiveChild()).toEqual({
      childId: scope.activeChildId,
      careSpaceId: scope.careSpaceId,
    });

    const switched = flow.confirmSwitch(started.operationId, {
      childId: createdSibling.childId,
      careSpaceId: createdSibling.careSpaceId,
    });
    expect(switched).toMatchObject({
      status: 'switched',
      activeChild: {
        childId: createdSibling.childId,
        careSpaceId: scope.careSpaceId,
      },
    });
    expect(flow.getStatus()).toBe('completed');
    expect(flow.getActiveChild()?.childId).toBe(createdSibling.childId);
  });

  test('rejects malformed, foreign, stale, and duplicate submission results', () => {
    const flow = new AddSiblingFlow(scope);
    reachReview(flow);
    const started = flow.beginSubmission();
    if (started.status !== 'pending') throw new Error('Expected pending submission');

    expect(flow.resolveSubmission(started.operationId, { status: 'created' })).toMatchObject({
      status: 'error',
      code: 'MALFORMED_RESPONSE',
    });
    expect(flow.resolveSubmission(started.operationId, {
      ...createdSibling,
      careSpaceId: 'cs_foreign',
    })).toMatchObject({ status: 'error', code: 'FOREIGN_SCOPE' });
    expect(flow.resolveSubmission('stale-operation', createdSibling)).toMatchObject({
      status: 'error',
      code: 'STALE_RESULT',
    });

    const resolved = flow.resolveSubmission(started.operationId, createdSibling);
    expect(resolved.status).toBe('awaiting_confirmation');
    expect(flow.resolveSubmission(started.operationId, createdSibling)).toMatchObject({
      status: 'error',
      code: 'DOUBLE_ACTION',
    });
  });

  test('supports retry after a transient failure and rejects late failure results', () => {
    const flow = new AddSiblingFlow(scope);
    reachReview(flow);
    const started = flow.beginSubmission();
    if (started.status !== 'pending') throw new Error('Expected pending submission');

    expect(flow.failSubmission(started.operationId, 'NETWORK_ERROR')).toMatchObject({
      status: 'retryable_failure',
      canRetry: true,
    });
    expect(flow.retry()).toMatchObject({ status: 'ready', step: 'review' });

    const retryStarted = flow.beginSubmission();
    if (retryStarted.status !== 'pending') throw new Error('Expected retry pending submission');
    expect(flow.failSubmission(started.operationId, 'SERVICE_UNAVAILABLE')).toMatchObject({
      status: 'error',
      code: 'STALE_RESULT',
    });
  });

  test('cancels idempotently, clears the sibling draft, and preserves the active child', () => {
    const flow = new AddSiblingFlow(scope);
    flow.updateDraft({ childFirstName: 'Lucia' });

    expect(flow.cancel()).toMatchObject({ status: 'cancelled', previousChildPreserved: true });
    expect(flow.getDraft()).toBeNull();
    expect(flow.getActiveChild()).toEqual({
      childId: scope.activeChildId,
      careSpaceId: scope.careSpaceId,
    });
    expect(flow.cancel()).toMatchObject({ status: 'cancelled', previousChildPreserved: true });
    expect(flow.updateDraft({ childFirstName: 'Late' })).toMatchObject({
      status: 'error',
      code: 'CANCELLED',
    });
  });

  test('returns a closed result union for unauthorized and permanent failures without leaking data', () => {
    const flow = new AddSiblingFlow(scope);
    flow.updateDraft({ childFirstName: 'Lucia' });
    const result: AddSiblingFlowResult = flow.failClosed('UNAUTHORIZED');

    expect(result).toEqual({
      status: 'error',
      code: 'UNAUTHORIZED',
    });
    expect(JSON.stringify(result)).not.toContain(scope.guardianId);
    expect(JSON.stringify(result)).not.toContain(scope.activeChildId);
    expect(flow.getDraft()).toBeNull();
  });

  test('accepts an explicit existing child context without exposing mutable references', () => {
    const child: ExistingChildContext = {
      childId: scope.activeChildId,
      careSpaceId: scope.careSpaceId,
      displayName: 'Existing child',
    };
    const flow = new AddSiblingFlow({ ...scope, activeChild: child });
    const activeChild = flow.getActiveChild();

    expect(activeChild).toEqual(child);
    expect(Object.isFrozen(activeChild)).toBe(true);
  });
});
