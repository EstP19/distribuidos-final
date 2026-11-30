import React from 'react';
import { fireEvent } from '@testing-library/react-native';
import { renderMobile } from '../../../../test/render';
import { NutritionPreviewSection } from './NutritionPreviewSection';

describe('NutritionPreviewSection Component', () => {
  test('renders age stage and nutrition guidance', async () => {
    const { getByTestId, getByText } = await renderMobile(
      <NutritionPreviewSection
        nutritionData={{ ageStage: 'Alimentación Complementaria Inicial' }}
      />
    );

    expect(getByTestId('nutrition-preview-section')).toBeTruthy();
    expect(getByText('Alimentación Complementaria Inicial')).toBeTruthy();
    expect(getByText(/Consulta siempre con tu pediatra/)).toBeTruthy();
  });

  test('triggers onViewNutrition when button is pressed', async () => {
    const onViewMock = jest.fn();
    const { getByTestId } = await renderMobile(
      <NutritionPreviewSection onViewNutrition={onViewMock} />
    );

    fireEvent.press(getByTestId('view-nutrition-button'));

    expect(onViewMock).toHaveBeenCalledTimes(1);
  });
});
