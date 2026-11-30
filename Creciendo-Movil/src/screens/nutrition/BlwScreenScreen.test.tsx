import React from 'react';
import { renderMobile } from '../../../test/render';
import { BlwScreenScreen } from './BlwScreenScreen';

describe('BlwScreenScreen', () => {
  test('renders BLW guidance cards, readiness signs, and safety warnings', async () => {
    const { getByTestId, getByText } = await renderMobile(
      <BlwScreenScreen countryOfCare="CO" />
    );

    expect(getByTestId('blw-screen')).toBeTruthy();
    expect(getByTestId('readiness-card')).toBeTruthy();
    expect(getByTestId('safe-cuts-card')).toBeTruthy();
    expect(getByTestId('safety-supervision-card')).toBeTruthy();
    expect(getByText(/Baby-Led Weaning \(BLW\)/)).toBeTruthy();
    expect(getByText(/Señales de Madurez para Iniciar BLW/)).toBeTruthy();
    expect(getByText(/NUNCA dejar al bebé solo/)).toBeTruthy();
  });
});
