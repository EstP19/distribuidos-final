import {
  buildSubmitPayload,
  createAdministrationFlow,
  attachAdministrationDraft,
  enterAdministrationDetails,
  selectVaccineAndDose,
} from './administration-flow';

describe('administration-flow state machine', () => {
  test('advances step by step from SELECT_VACCINE to REVIEW', () => {
    let state = createAdministrationFlow('ch_1', 'cs_1');
    expect(state.step).toBe('SELECT_VACCINE');

    state = selectVaccineAndDose(state, 'PENTA', 1);
    expect(state.step).toBe('DETAILS_ENTRY');
    expect(state.vaccineCode).toBe('PENTA');

    state = enterAdministrationDetails(state, {
      administeredAt: '2026-02-01T10:00:00Z',
      lotNumber: 'LOT12345',
    });
    expect(state.step).toBe('REVIEW');
    expect(state.lotNumber).toBe('LOT12345');

    state = attachAdministrationDraft(state, 'draft-1', `record_vaccine_administration:${'a'.repeat(64)}`);

    const payload = buildSubmitPayload(state);
    expect(payload).not.toBeNull();
    expect(payload?.vaccineCode).toBe('PENTA');
    expect(payload?.evidenceDraftId).toBe('draft-1');
    expect(state.idempotencyKey).toBe(`record_vaccine_administration:${'a'.repeat(64)}`);
  });

  test('does not attach an invalid draft or idempotency key', () => {
    const state = createAdministrationFlow('ch_1', 'cs_1');
    const next = attachAdministrationDraft(state, 'draft-1', 'bad-key');
    expect(next.errorMsg).toBe('INVALID_DRAFT_OR_IDEMPOTENCY');
    expect(next.evidenceDraftId).toBeUndefined();
  });

  test('prevents future administration dates', () => {
    let state = createAdministrationFlow('ch_1', 'cs_1');
    state = selectVaccineAndDose(state, 'BCG', 1);

    const futureDate = new Date(Date.now() + 86400000 * 5).toISOString();
    state = enterAdministrationDetails(state, { administeredAt: futureDate });

    expect(state.errorMsg).toBe('FUTURE_DATE_NOT_ALLOWED');
    expect(state.step).toBe('DETAILS_ENTRY');
  });
});
