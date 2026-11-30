import React from 'react';
import { renderMobile } from '../../../test/render';
import { EducationalMenuIdea } from '../../modules/nutrition/nutrition-contracts';
import { MenuScreenScreen } from './MenuScreenScreen';

const sampleMenus: EducationalMenuIdea[] = [
  {
    id: 'menu_1',
    title: 'Desayuno Fortificado',
    minAgeMonths: 6,
    maxAgeMonths: 8,
    mealType: 'BREAKFAST',
    sampleItems: ['Cereal de avena', 'Puré de papaya'],
    sourceVersion: 'v1.0.0',
  },
];

describe('MenuScreenScreen', () => {
  test('renders empty state when menus array is empty', async () => {
    const { getByTestId, getByText } = await renderMobile(
      <MenuScreenScreen menus={[]} />
    );

    expect(getByTestId('menu-screen-empty')).toBeTruthy();
    expect(getByText(/No hay modelos de menú cargados/)).toBeTruthy();
  });

  test('renders menu items and sample combinations', async () => {
    const { getByTestId, getByText } = await renderMobile(
      <MenuScreenScreen menus={sampleMenus} />
    );

    expect(getByTestId('menu-screen')).toBeTruthy();
    expect(getByTestId('menu-item-menu_1')).toBeTruthy();
    expect(getByText(/Desayuno Fortificado/)).toBeTruthy();
    expect(getByText(/Cereal de avena/)).toBeTruthy();
  });
});
