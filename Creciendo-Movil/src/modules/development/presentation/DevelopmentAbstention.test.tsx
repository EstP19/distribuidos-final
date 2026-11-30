import React from 'react';
import { renderMobile } from '../../../../test/render';
import { DevelopmentAbstention } from './DevelopmentAbstention';

describe('DevelopmentAbstention presentation', () => {
  test('renders diagnostic request abstention notice and pediatric safety rule', async () => {
    const { getByTestId, getByText } = await renderMobile(
      <DevelopmentAbstention reason="DIAGNOSTIC_REQUEST" />
    );

    expect(getByTestId('development-abstention')).toBeTruthy();
    expect(getByText(/Abstención Clínica — Solicitud Diagnóstica/)).toBeTruthy();
    expect(getByText(/Consulte a su pediatra/)).toBeTruthy();
    expect(getByText(/Invariante de Seguridad Pediátrica/)).toBeTruthy();
  });

  test('renders out of scope concern abstention notice', async () => {
    const { getByTestId, getByText } = await renderMobile(
      <DevelopmentAbstention reason="OUT_OF_SCOPE_CONCERN" />
    );

    expect(getByTestId('development-abstention')).toBeTruthy();
    expect(getByText(/Inquietud no Algorítmica/)).toBeTruthy();
  });
});
