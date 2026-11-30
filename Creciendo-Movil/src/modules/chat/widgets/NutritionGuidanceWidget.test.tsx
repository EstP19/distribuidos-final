import React from 'react';
import { renderMobile } from '@test/render';
import { NutritionGuidanceWidget } from './NutritionGuidanceWidget';

describe('NutritionGuidanceWidget (CR-13-28)', () => {
  test('renders nutrition guidance, allowed foods, and allergy restrictions', async () => {
    const payload = {
      stageName: 'Alimentación Complementaria (6 meses)',
      recommendedFoods: ['Puré de verdura (zanahoria, auyama)', 'Papilla de banano'],
      avoidFoods: ['Miel de abejas', 'Leche entera de vaca', 'Sal o azúcar añadida'],
      allergenAlert: 'Introducir un alimento nuevo a la vez durante 3 días.',
    };

    const { getByTestId, getByText } = await renderMobile(
      <NutritionGuidanceWidget name="nutrition_guidance" version="1.0.0" payload={payload} />
    );

    expect(getByTestId('nutrition-guidance-widget')).toBeTruthy();
    expect(getByText(/Guía Nutricional - Alimentación Complementaria/i)).toBeTruthy();
    expect(getByText(/Puré de verdura/i)).toBeTruthy();
    expect(getByText(/Miel de abejas/i)).toBeTruthy();
    expect(getByText(/Introducir un alimento nuevo a la vez/i)).toBeTruthy();
  });
});
