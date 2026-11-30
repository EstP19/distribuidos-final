import React from 'react';
import { renderMobile } from '../../../test/render';
import { NutritionChildContext } from '../../modules/nutrition/nutrition-contracts';
import { AgeStageScreenScreen } from './AgeStageScreenScreen';

describe('AgeStageScreenScreen', () => {
  test('renders empty state when childContext is null', async () => {
    const { getByTestId, getByText } = await renderMobile(
      <AgeStageScreenScreen childContext={null} />
    );

    expect(getByTestId('age-stage-empty')).toBeTruthy();
    expect(getByText(/No hay contexto de niño activo/)).toBeTruthy();
  });

  test('renders complementary feeding start guidance for 7 month infant', async () => {
    const sampleCtx: NutritionChildContext = {
      childId: 'ch_1',
      careSpaceId: 'cs_1',
      ageMonths: 7,
      isPremature: false,
      declaredAllergies: [],
      countryOfCare: 'CO',
    };

    const { getByTestId, getByText } = await renderMobile(
      <AgeStageScreenScreen childContext={sampleCtx} />
    );

    expect(getByTestId('age-stage-screen')).toBeTruthy();
    expect(getByTestId('guidance-complementary-start')).toBeTruthy();
    expect(getByText(/Inicio de Alimentación Complementaria/)).toBeTruthy();
    expect(getByText(/Edad efectiva: 7 meses/)).toBeTruthy();
  });
});
