import React from 'react';
import { renderMobile } from '../../../test/render';
import { RecipeGuidance } from '../../modules/nutrition/nutrition-contracts';
import { RecipeDetailScreenScreen } from './RecipeDetailScreenScreen';

const sampleRecipe: RecipeGuidance = {
  id: 'rec_1',
  title: 'Puré Suave de Aguacate',
  minAgeMonths: 6,
  feedingMethod: 'TRADITIONAL_PURÉE',
  ingredients: ['Aguacate suave', 'Leche materna/fórmula opcional'],
  textureDescription: 'Puré cremoso sin grumos',
  chokingSafetyNotes: 'Verifique consistencia suave',
  sourceVersion: 'v1.0.0-co',
};

describe('RecipeDetailScreenScreen', () => {
  test('renders empty state when recipe is null', async () => {
    const { getByTestId, getByText } = await renderMobile(
      <RecipeDetailScreenScreen recipe={null} />
    );

    expect(getByTestId('recipe-detail-empty')).toBeTruthy();
    expect(getByText(/Receta no encontrada/)).toBeTruthy();
  });

  test('renders recipe details, ingredients, texture safety box, and steps', async () => {
    const { getByTestId, getByText } = await renderMobile(
      <RecipeDetailScreenScreen recipe={sampleRecipe} />
    );

    expect(getByTestId('recipe-detail-screen')).toBeTruthy();
    expect(getByTestId('ingredients-card')).toBeTruthy();
    expect(getByTestId('texture-safety-card')).toBeTruthy();
    expect(getByTestId('steps-card')).toBeTruthy();
    expect(getByText(/Puré Suave de Aguacate/)).toBeTruthy();
    expect(getByText(/Aguacate suave/)).toBeTruthy();
    expect(getByText(/Verifique consistencia suave/)).toBeTruthy();
  });
});
