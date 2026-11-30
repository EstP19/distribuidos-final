import React from 'react';
import { renderMobile } from '../../../test/render';
import { NutritionSourcesScreen } from './NutritionSourcesScreen';

describe('NutritionSourcesScreen', () => {
  test('renders validity info card, sources list, and disclaimer', async () => {
    const { getByTestId, getByText } = await renderMobile(
      <NutritionSourcesScreen countryOfCare="CO" packageVersion="v2026.1" />
    );

    expect(getByTestId('nutrition-sources-screen')).toBeTruthy();
    expect(getByTestId('validity-info-card')).toBeTruthy();
    expect(getByTestId('sources-list-card')).toBeTruthy();
    expect(getByText(/Fuentes y Validez Institucional/)).toBeTruthy();
    expect(getByText(/Organización Mundial de la Salud \(OMS\)/)).toBeTruthy();
    expect(getByText(/GABA/)).toBeTruthy();
  });
});
