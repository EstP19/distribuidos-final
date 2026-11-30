import React from 'react';
import { renderMobile } from '@test/render';
import { GrowthSummaryWidget } from './GrowthSummaryWidget';

describe('GrowthSummaryWidget (CR-13-24)', () => {
  test('renders backend growth payload data correctly', async () => {
    const payload = {
      childName: 'Mateo',
      lastMeasuredDate: '2026-08-01',
      weightKg: 8.2,
      heightCm: 68.5,
      headCircumferenceCm: 43.0,
      percentileSummary: 'Percentil 50-75 (OMS)',
    };

    const { getByTestId, getByText } = await renderMobile(
      <GrowthSummaryWidget name="growth_summary" version="1.0.0" payload={payload} />
    );

    expect(getByTestId('growth-summary-widget')).toBeTruthy();
    expect(getByText(/Resumen de Crecimiento - Mateo/i)).toBeTruthy();
    expect(getByText(/8.2 kg/i)).toBeTruthy();
    expect(getByText(/68.5 cm/i)).toBeTruthy();
    expect(getByText(/Percentil 50-75 \(OMS\)/i)).toBeTruthy();
  });
});
