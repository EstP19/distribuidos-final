import React from 'react';
import { fireEvent } from '@testing-library/react-native';
import { renderMobile } from '../../../../test/render';
import { GrowthPreviewSection } from './GrowthPreviewSection';

describe('GrowthPreviewSection Component', () => {
  test('renders weight and height metrics', async () => {
    const { getByTestId, getByText } = await renderMobile(
      <GrowthPreviewSection
        growthData={{
          lastWeightKg: 10.5,
          lastHeightCm: 80.0,
          measuredAt: '2026-08-01',
        }}
      />
    );

    expect(getByTestId('growth-preview-section')).toBeTruthy();
    expect(getByText('10.5 kg')).toBeTruthy();
    expect(getByText('80 cm')).toBeTruthy();
    expect(getByText(/Último registro: 2026-08-01/)).toBeTruthy();
  });

  test('triggers onViewDetails when button is pressed', async () => {
    const onViewMock = jest.fn();
    const { getByTestId } = await renderMobile(
      <GrowthPreviewSection onViewDetails={onViewMock} />
    );

    fireEvent.press(getByTestId('view-growth-details-button'));

    expect(onViewMock).toHaveBeenCalledTimes(1);
  });
});
