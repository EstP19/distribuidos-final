import {
  confirmExtremeValue,
  createMeasurementFlow,
  goToStep,
  selectMeasurementType,
  setMeasurementContext,
  setMeasurementValue,
  validateDraftForSubmission,
} from './measurement-flow';

describe('MeasurementFlow', () => {
  test('creates flow in initial TYPE_SELECTION state', () => {
    const flow = createMeasurementFlow('ch_1', 'cs_1');
    expect(flow.currentStep).toBe('TYPE_SELECTION');
    expect(flow.draft.childId).toBe('ch_1');
    expect(flow.draft.careSpaceId).toBe('cs_1');
  });

  test('transitions through steps cleanly', () => {
    let flow = createMeasurementFlow('ch_1', 'cs_1');

    // Step 1: Select type
    flow = selectMeasurementType(flow, 'WEIGHT');
    expect(flow.currentStep).toBe('VALUE_INPUT');
    expect(flow.draft.measurementType).toBe('WEIGHT');
    expect(flow.draft.unit).toBe('kg');

    // Step 2: Set value
    flow = setMeasurementValue(flow, 4.2);
    expect(flow.currentStep).toBe('CONTEXT_INPUT');
    expect(flow.draft.value).toBe('4.2');

    // Step 3: Set context
    flow = setMeasurementContext(flow, { notes: 'Medido en consulta' });
    expect(flow.currentStep).toBe('REVIEW');
    expect(flow.draft.notes).toBe('Medido en consulta');

    // Validate draft
    expect(validateDraftForSubmission(flow.draft)).toBe(true);
  });

  test('rejects negative or zero measurement values', () => {
    let flow = createMeasurementFlow('ch_1', 'cs_1');
    flow = selectMeasurementType(flow, 'LENGTH_HEIGHT');
    flow = setMeasurementValue(flow, -5);

    expect(flow.isValid).toBe(false);
    expect(flow.error).toBeDefined();
  });

  test('preserves the decimal lexeme in the draft instead of coercing it to a number', () => {
    let flow = createMeasurementFlow('ch_1', 'cs_1');
    flow = selectMeasurementType(flow, 'WEIGHT');
    flow = setMeasurementValue(flow, 4.2);

    expect(flow.draft.value).toBe('4.2');
    expect(validateDraftForSubmission(flow.draft)).toBe(true);
  });

  test('accepts a string lexeme and validates it without numeric coercion', () => {
    let flow = createMeasurementFlow('ch_1', 'cs_1');
    flow = selectMeasurementType(flow, 'WEIGHT');
    flow = setMeasurementValue(flow, '04.200');

    expect(flow.isValid).toBe(false);
    expect(flow.draft.value).toBeUndefined();
    expect(flow.error).toBeDefined();

    flow = setMeasurementValue(flow, '4.200');
    expect(flow.draft.value).toBe('4.200');
    expect(validateDraftForSubmission(flow.draft)).toBe(true);
  });

  test('supports extreme value confirmation transition', () => {
    let flow = createMeasurementFlow('ch_1', 'cs_1');
    flow = selectMeasurementType(flow, 'WEIGHT');
    flow = setMeasurementValue(flow, 25); // high weight for infant
    flow = confirmExtremeValue(flow);

    expect(flow.draft.isConfirmedExtreme).toBe(true);
    expect(flow.currentStep).toBe('REVIEW');
  });

  test('allows navigating directly to a given step', () => {
    let flow = createMeasurementFlow('ch_1', 'cs_1');
    flow = goToStep(flow, 'TYPE_SELECTION');
    expect(flow.currentStep).toBe('TYPE_SELECTION');
  });
});
