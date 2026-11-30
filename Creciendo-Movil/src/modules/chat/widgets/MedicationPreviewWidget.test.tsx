import React from 'react';
import { renderMobile } from '@test/render';
import { MedicationPreviewWidget } from './MedicationPreviewWidget';

describe('MedicationPreviewWidget (CR-13-26)', () => {
  test('renders medication schedule preview with non-prescriptive warning', async () => {
    const payload = {
      medicationName: 'Acetaminofén jarabe 120mg/5ml',
      doseText: '5 ml cada 8 horas según indicación pediátrica',
      instructions: 'Administrar con alimentos si hay malestar gástrico.',
      source: 'Receta / Consulta previa',
    };

    const { getByTestId, getByText } = await renderMobile(
      <MedicationPreviewWidget name="medication_schedule_preview" version="1.0.0" payload={payload} />
    );

    expect(getByTestId('medication-preview-widget')).toBeTruthy();
    expect(getByText(/Recordatorio de Medicación/i)).toBeTruthy();
    expect(getByText(/Acetaminofén jarabe 120mg\/5ml/i)).toBeTruthy();
    expect(getByText(/5 ml cada 8 horas/i)).toBeTruthy();
    expect(getByText(/Consulte siempre con su pediatra/i)).toBeTruthy();
  });
});
