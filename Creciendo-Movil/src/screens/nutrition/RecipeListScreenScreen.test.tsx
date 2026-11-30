import React from 'react';
import { act, fireEvent } from '@testing-library/react-native';
import { renderMobile } from '../../../test/render';
import { RecipeGuidance } from '../../modules/nutrition/nutrition-contracts';
import { RecipeListScreenScreen } from './RecipeListScreenScreen';

const sampleRecipes: RecipeGuidance[] = [
  {
    id: 'rec_1',
    title: 'Puré de Aguacate',
    minAgeMonths: 6,
    feedingMethod: 'TRADITIONAL_PURÉE',
    ingredients: ['Aguacate'],
    textureDescription: 'Puré cremoso',
    chokingSafetyNotes: 'Sin grumos',
    sourceVersion: 'v1.0.0',
  },
  {
    id: 'rec_2',
    title: 'Bastones de Camote',
    minAgeMonths: 6,
    feedingMethod: 'BLW',
    ingredients: ['Camote'],
    textureDescription: 'Bastones suaves',
    chokingSafetyNotes: 'Aplasto fácil',
    sourceVersion: 'v1.0.0',
  },
];

describe('RecipeListScreenScreen', () => {
  test('renders recipe list, filter bar, and filters by feeding method', async () => {
    const { getByTestId, queryByTestId } = await renderMobile(
      <RecipeListScreenScreen recipes={sampleRecipes} />
    );

    expect(getByTestId('recipe-list-screen')).toBeTruthy();
    expect(getByTestId('method-filter-bar')).toBeTruthy();
    expect(getByTestId('recipe-item-rec_1')).toBeTruthy();
    expect(getByTestId('recipe-item-rec_2')).toBeTruthy();

    await act(async () => {
      fireEvent.press(getByTestId('filter-blw-btn'));
      await new Promise((r) => setTimeout(r, 50));
    });

    expect(getByTestId('recipe-item-rec_2')).toBeTruthy();
    expect(queryByTestId('recipe-item-rec_1')).toBeNull();
  });
});
