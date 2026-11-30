import React from 'react';
import { fireEvent } from '@testing-library/react-native';
import { renderMobile } from '../../../../test/render';
import { DevelopmentPreviewSection } from './DevelopmentPreviewSection';

describe('DevelopmentPreviewSection Component', () => {
  test('renders recent observations count and disclaimer', async () => {
    const { getByTestId, getByText } = await renderMobile(
      <DevelopmentPreviewSection developmentData={{ recentObservationsCount: 3 }} />
    );

    expect(getByTestId('development-preview-section')).toBeTruthy();
    expect(getByText(/Observaciones del cuidador registradas: 3/)).toBeTruthy();
    expect(getByText(/no constituyen evaluación EAD-3 ni diagnóstico/)).toBeTruthy();
  });

  test('triggers onViewDevelopment when button is pressed', async () => {
    const onViewMock = jest.fn();
    const { getByTestId } = await renderMobile(
      <DevelopmentPreviewSection onViewDevelopment={onViewMock} />
    );

    fireEvent.press(getByTestId('view-development-button'));

    expect(onViewMock).toHaveBeenCalledTimes(1);
  });
});
