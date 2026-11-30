import React from 'react';
import { renderMobile } from '../../../../test/render';
import { VaccineDoseStatus } from '../immunization-contracts';
import { ImmunizationStatusMapping } from './ImmunizationStatusMapping';

const sampleAppliedDose: VaccineDoseStatus = {
  id: 'd_1',
  vaccineCode: 'BCG',
  vaccineName: 'BCG (Tuberculosis)',
  doseNumber: 1,
  targetAgeMonths: 0,
  statusCode: 'APPLIED',
  appliedDate: '2026-01-10T10:00:00Z',
};

const sampleOverdueDose: VaccineDoseStatus = {
  id: 'd_2',
  vaccineCode: 'PENTA',
  vaccineName: 'Pentavalente DPT-HB-Hib',
  doseNumber: 1,
  targetAgeMonths: 2,
  statusCode: 'OVERDUE',
  dueDate: '2026-02-15T00:00:00Z',
};

describe('ImmunizationStatusMapping', () => {
  test('renders APPLIED dose status correctly with applied date', async () => {
    const { getByTestId, getByText } = await renderMobile(
      <ImmunizationStatusMapping doseStatus={sampleAppliedDose} />
    );

    expect(getByTestId('dose-card-d_1')).toBeTruthy();
    expect(getByTestId('status-label-text').children[0]).toBe('Aplicada');
    expect(getByText(/BCG \(Tuberculosis\)/)).toBeTruthy();
    expect(getByTestId('applied-date-text')).toBeTruthy();
  });

  test('renders OVERDUE dose status correctly with recommendation copy', async () => {
    const { getByTestId, getByText } = await renderMobile(
      <ImmunizationStatusMapping doseStatus={sampleOverdueDose} />
    );

    expect(getByTestId('status-label-text').children[0]).toBe('Atrasada');
    expect(getByText(/Se sugiere consultar con su pediatra/)).toBeTruthy();
  });
});
