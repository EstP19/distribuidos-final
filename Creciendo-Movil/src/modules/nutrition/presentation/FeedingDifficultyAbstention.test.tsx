import React from 'react';
import { renderMobile } from '../../../../test/render';
import { FeedingDifficultyAbstention } from './FeedingDifficultyAbstention';

describe('FeedingDifficultyAbstention presentation', () => {
  test('renders swallowing difficulty abstention notice and pediatric consultation advice', async () => {
    const { getByTestId, getByText } = await renderMobile(
      <FeedingDifficultyAbstention reason="SWALLOWING_DIFFICULTY" />
    );

    expect(getByTestId('feeding-difficulty-abstention')).toBeTruthy();
    expect(getByText(/Dificultad de Deglución o Atoro/)).toBeTruthy();
    expect(getByText(/Consulte presencialmente a su pediatra/)).toBeTruthy();
    expect(getByText(/Invariante Nutricional de Seguridad/)).toBeTruthy();
  });

  test('renders severe allergy reaction abstention notice and emergency instructions', async () => {
    const { getByTestId, getByText } = await renderMobile(
      <FeedingDifficultyAbstention reason="SEVERE_ALLERGY_REACTION" />
    );

    expect(getByTestId('feeding-difficulty-abstention')).toBeTruthy();
    expect(getByText(/Reacción Alérgica Sospechosa/)).toBeTruthy();
    expect(getByText(/acuda de inmediato a Urgencias/)).toBeTruthy();
  });
});
