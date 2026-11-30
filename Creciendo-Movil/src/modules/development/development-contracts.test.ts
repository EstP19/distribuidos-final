import {
  parseDevelopmentObservation,
  parseMilestoneSuggestion,
} from './development-contracts';

describe('development-contracts', () => {
  test('parses valid DevelopmentObservation', () => {
    const raw = {
      id: 'obs_1',
      childId: 'ch_1',
      careSpaceId: 'cs_1',
      domain: 'GROSS_MOTOR',
      title: 'Sostiene la cabeza erguida',
      description: 'Durante la consulta el niño logró sostener erguida la cabeza por 10 segundos.',
      observedAt: '2026-03-01T00:00:00Z',
      provenance: 'GUARDIAN_OBSERVATION',
    };

    const parsed = parseDevelopmentObservation(raw);
    expect(parsed).not.toBeNull();
    expect(parsed?.domain).toBe('GROSS_MOTOR');
    expect(parsed?.title).toBe('Sostiene la cabeza erguida');
  });

  test('returns null for invalid DevelopmentObservation', () => {
    expect(parseDevelopmentObservation(null)).toBeNull();
    expect(parseDevelopmentObservation({ domain: 'INVALID_DOMAIN' })).toBeNull();
  });

  test('parses valid MilestoneSuggestion', () => {
    const raw = {
      code: 'MS_MOTOR_01',
      domain: 'GROSS_MOTOR',
      minAgeMonths: 2,
      maxAgeMonths: 4,
      title: 'Levanta la cabeza estando boca abajo',
      description: 'El niño levanta el pecho y sostiene la cabeza estando sobre su abdomen.',
      guidanceText: 'Promueva momentos breves de tiempo boca abajo (tummy time) bajo supervisión constante.',
      sourceVersion: 'v1.0.0-co',
    };

    const parsed = parseMilestoneSuggestion(raw);
    expect(parsed).not.toBeNull();
    expect(parsed?.code).toBe('MS_MOTOR_01');
    expect(parsed?.sourceVersion).toBe('v1.0.0-co');
  });
});
