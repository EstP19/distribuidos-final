import React from 'react';
import { renderMobile } from '@test/render';
import { VaccinationStatusWidget } from './VaccinationStatusWidget';

describe('VaccinationStatusWidget (CR-13-25)', () => {
  test('renders vaccination status list and scheme info correctly', async () => {
    const payload = {
      scheme: 'PAI Colombia',
      childName: 'Mateo',
      upToDateCount: 4,
      pendingCount: 1,
      nextVaccine: {
        name: 'Hexavalente',
        dueDate: '2026-09-15',
      },
    };

    const { getByTestId, getByText } = await renderMobile(
      <VaccinationStatusWidget name="vaccination_status" version="1.0.0" payload={payload} />
    );

    expect(getByTestId('vaccination-status-widget')).toBeTruthy();
    expect(getByText(/Estado de Vacunación - Mateo/i)).toBeTruthy();
    expect(getByText(/Esquema: PAI Colombia/i)).toBeTruthy();
    expect(getByText(/Próxima: Hexavalente/i)).toBeTruthy();
  });
});
