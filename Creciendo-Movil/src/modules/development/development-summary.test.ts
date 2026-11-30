import { DevelopmentObservation } from './development-contracts';
import { generateConsultationSummaryPayload } from './development-summary';

const sampleObs: DevelopmentObservation[] = [
  {
    id: 'obs_1',
    childId: 'ch_1',
    careSpaceId: 'cs_1',
    domain: 'GROSS_MOTOR',
    title: 'Sostiene la cabeza',
    description: 'Sostiene erguida la cabeza boca abajo.',
    observedAt: '2026-03-01T00:00:00Z',
    provenance: 'GUARDIAN_OBSERVATION',
    createdAt: '2026-03-01T00:00:00Z',
  },
  {
    id: 'obs_2',
    childId: 'ch_1',
    careSpaceId: 'cs_1',
    domain: 'LANGUAGE_COMMUNICATION',
    title: 'Primeros balbuceos',
    description: 'Emite sonidos vocálicos constantes.',
    observedAt: '2026-03-02T00:00:00Z',
    provenance: 'GUARDIAN_OBSERVATION',
    createdAt: '2026-03-02T00:00:00Z',
  },
];

describe('development-summary service', () => {
  test('generates voluntary consultation summary payload with domain counts and disclaimer', () => {
    const summary = generateConsultationSummaryPayload('ch_1', 'cs_1', sampleObs);

    expect(summary.childId).toBe('ch_1');
    expect(summary.careSpaceId).toBe('cs_1');
    expect(summary.totalObservationsCount).toBe(2);
    expect(summary.domainCounts.GROSS_MOTOR).toBe(1);
    expect(summary.domainCounts.LANGUAGE_COMMUNICATION).toBe(1);
    expect(summary.disclaimer).toMatch(/Resumen de Observaciones del Guardián/);
    expect(summary.disclaimer).toMatch(/no reemplaza la evaluación clínica o tamizaje EAD-3/);
  });
});
