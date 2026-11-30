import { DevelopmentObservationDraft } from './observation-flow';
import { draftToObservation, validateObservationDraft } from './observation-flow';

describe('observation-flow service', () => {
  test('validates incomplete draft and reports errors', () => {
    const draft: DevelopmentObservationDraft = {};
    const validation = validateObservationDraft(draft);

    expect(validation.isValid).toBe(false);
    expect(validation.errors.domain).toBeTruthy();
    expect(validation.errors.title).toBeTruthy();
    expect(validation.errors.description).toBeTruthy();
    expect(validation.errors.observedAt).toBeTruthy();
  });

  test('converts complete draft into DevelopmentObservation object', () => {
    const draft: DevelopmentObservationDraft = {
      childId: 'ch_1',
      careSpaceId: 'cs_1',
      domain: 'GROSS_MOTOR',
      title: 'Dio sus primeros pasos',
      description: 'El niño caminó 3 pasos hacia su mamá de forma independiente.',
      observedAt: '2026-03-01T00:00:00Z',
    };

    const obs = draftToObservation(draft, 'obs_100');
    expect(obs).not.toBeNull();
    expect(obs?.id).toBe('obs_100');
    expect(obs?.domain).toBe('GROSS_MOTOR');
    expect(obs?.provenance).toBe('GUARDIAN_OBSERVATION');
  });
});
