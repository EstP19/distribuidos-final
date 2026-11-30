import React from 'react';
import { renderMobile } from '../../../test/render';
import { VaccineDoseStatus } from '../../modules/immunization/immunization-contracts';
import { VaccineDetailScreenScreen } from './VaccineDetailScreenScreen';

const sampleDose: VaccineDoseStatus = {
  id: 'dose_penta_1',
  vaccineCode: 'PENTA',
  vaccineName: 'Pentavalente (DPT-HB-Hib)',
  doseNumber: 1,
  targetAgeMonths: 2,
  statusCode: 'APPLIED',
  appliedDate: '2026-02-01T10:00:00Z',
};

describe('VaccineDetailScreenScreen', () => {
  test('renders title, status mapping card, and educational content', async () => {
    const { getByTestId, getByText } = await renderMobile(
      <VaccineDetailScreenScreen doseStatus={sampleDose} />
    );

    expect(getByTestId('vaccine-detail-title')).toBeTruthy();
    expect(getByTestId('dose-card-dose_penta_1')).toBeTruthy();
    expect(getByTestId('educational-info-card')).toBeTruthy();
    expect(getByText(/Pentavalente \(DPT-HB-Hib\)/)).toBeTruthy();
  });

  test('renders empty state if doseStatus is not provided', async () => {
    const { getByTestId } = await renderMobile(<VaccineDetailScreenScreen />);

    expect(getByTestId('vaccine-detail-empty')).toBeTruthy();
  });
});
