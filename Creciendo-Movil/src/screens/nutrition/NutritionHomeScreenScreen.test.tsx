import React from 'react';
import { renderMobile } from '../../../test/render';
import { NutritionChildContext } from '../../modules/nutrition/nutrition-contracts';
import { NutritionHomeScreenScreen } from './NutritionHomeScreenScreen';

const sampleCtx: NutritionChildContext = {
  childId: 'ch_1',
  careSpaceId: 'cs_1',
  ageMonths: 7,
  isPremature: false,
  declaredAllergies: [],
  countryOfCare: 'CO',
};

describe('NutritionHomeScreenScreen', () => {
  test('renders empty state when childContext is null', async () => {
    const { getByTestId, getByText } = await renderMobile(
      <NutritionHomeScreenScreen childContext={null} />
    );

    expect(getByTestId('nutrition-home-empty')).toBeTruthy();
    expect(getByText(/No hay un niño activo seleccionado/)).toBeTruthy();
  });

  test('renders active feeding stage and navigation cards for active child', async () => {
    const { getByTestId, getByText } = await renderMobile(
      <NutritionHomeScreenScreen childContext={sampleCtx} />
    );

    expect(getByTestId('nutrition-home-screen')).toBeTruthy();
    expect(getByTestId('current-stage-card')).toBeTruthy();
    expect(getByText(/Inicio de Alimentación Complementaria/)).toBeTruthy();
    expect(getByTestId('nav-traditional-card')).toBeTruthy();
    expect(getByTestId('nav-blw-card')).toBeTruthy();
    expect(getByTestId('nav-recipes-card')).toBeTruthy();
    expect(getByTestId('nav-safety-card')).toBeTruthy();
  });
});
