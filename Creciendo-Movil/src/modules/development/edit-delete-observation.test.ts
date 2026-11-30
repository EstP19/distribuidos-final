import { DevelopmentObservation } from './development-contracts';
import { deleteObservation, updateObservation } from './edit-delete-observation';

const guardianObs: DevelopmentObservation = {
  id: 'obs_1',
  childId: 'ch_1',
  careSpaceId: 'cs_1',
  domain: 'GROSS_MOTOR',
  title: 'Dio 3 pasos solo',
  description: 'Se soltó del mueble y caminó 3 pasos.',
  observedAt: '2026-03-01T00:00:00Z',
  provenance: 'GUARDIAN_OBSERVATION',
  createdAt: '2026-03-01T00:00:00Z',
};

const clinicianObs: DevelopmentObservation = {
  ...guardianObs,
  id: 'obs_2',
  provenance: 'CLINICIAN_ENTRY',
};

describe('edit-delete-observation service', () => {
  test('updates guardian observation with valid draft', () => {
    const res = updateObservation(guardianObs, { title: 'Dio 5 pasos sin ayuda' });
    expect(res.success).toBe(true);
    expect(res.updatedObservation?.title).toBe('Dio 5 pasos sin ayuda');
  });

  test('prevents updating clinician observation', () => {
    const res = updateObservation(clinicianObs, { title: 'Modificado por error' });
    expect(res.success).toBe(false);
    expect(res.error).toMatch(/Únicamente las observaciones/);
  });

  test('deletes guardian observation only when confirmed', () => {
    const unconfirmed = deleteObservation(guardianObs, false);
    expect(unconfirmed.success).toBe(false);
    expect(unconfirmed.error).toMatch(/confirmación/);

    const confirmed = deleteObservation(guardianObs, true);
    expect(confirmed.success).toBe(true);
    expect(confirmed.deletedId).toBe('obs_1');
  });

  test('prevents deleting clinician observation', () => {
    const res = deleteObservation(clinicianObs, true);
    expect(res.success).toBe(false);
    expect(res.error).toMatch(/profesionales/);
  });
});
