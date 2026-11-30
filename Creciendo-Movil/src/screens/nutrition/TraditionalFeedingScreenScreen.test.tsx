import React from 'react';
import { renderMobile } from '../../../test/render';
import { TraditionalFeedingScreenScreen } from './TraditionalFeedingScreenScreen';

describe('TraditionalFeedingScreenScreen', () => {
  test('renders traditional feeding guidance cards and Colombia source', async () => {
    const { getByTestId, getByText } = await renderMobile(
      <TraditionalFeedingScreenScreen countryOfCare="CO" />
    );

    expect(getByTestId('traditional-feeding-screen')).toBeTruthy();
    expect(getByTestId('progression-card')).toBeTruthy();
    expect(getByTestId('allergen-intro-card')).toBeTruthy();
    expect(getByTestId('portion-guide-card')).toBeTruthy();
    expect(getByText(/Método Tradicional \(Purés y Cuchara\)/)).toBeTruthy();
    expect(getByText(/Guías Alimentarias Basadas en Alimentos \(GABA\)/)).toBeTruthy();
  });
});
