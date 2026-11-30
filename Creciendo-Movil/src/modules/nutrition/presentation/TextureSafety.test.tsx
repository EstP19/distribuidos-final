import React from 'react';
import { renderMobile } from '../../../../test/render';
import { TextureSafety } from './TextureSafety';

describe('TextureSafety presentation', () => {
  test('renders texture safety component, choking hazards, and emergency boundary', async () => {
    const { getByTestId, getByText } = await renderMobile(
      <TextureSafety ageMonths={7} />
    );

    expect(getByTestId('texture-safety-component')).toBeTruthy();
    expect(getByText(/Seguridad en Texturas y Prevención de Atragantamiento/)).toBeTruthy();
    expect(getByText(/Purés cremosos a majados blandos/)).toBeTruthy();
    expect(getByText(/Uvas enteras o tomates cherry/)).toBeTruthy();
    expect(getByText(/Invariante Pediátrica de Emergencia/)).toBeTruthy();
  });
});
