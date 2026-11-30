import React from 'react';
import { renderMobile } from '../../../../test/render';
import { RestrictedFoods } from './RestrictedFoods';

describe('RestrictedFoods presentation', () => {
  test('renders restricted foods warnings for infant under 12 months (honey botulism warning)', async () => {
    const { getByTestId, getByText } = await renderMobile(
      <RestrictedFoods ageMonths={7} />
    );

    expect(getByTestId('restricted-foods-component')).toBeTruthy();
    expect(getByTestId('under-12m-restrictions')).toBeTruthy();
    expect(getByText(/Miel de abejas:/)).toBeTruthy();
    expect(getByText(/BOTULISMO INFANTIL/)).toBeTruthy();
    expect(getByText(/Leche entera de vaca/)).toBeTruthy();
  });

  test('renders age-appropriate guidelines for child over 12 months', async () => {
    const { getByTestId, getByText } = await renderMobile(
      <RestrictedFoods ageMonths={14} />
    );

    expect(getByTestId('restricted-foods-component')).toBeTruthy();
    expect(getByTestId('over-12m-restrictions')).toBeTruthy();
    expect(getByText(/Pautas a partir de los 12 meses/)).toBeTruthy();
  });
});
