import React from 'react';
import { fireEvent } from '@testing-library/react-native';
import { renderMobile } from '../../../test/render';
import { GestationalAgeScreenScreen } from './GestationalAgeScreenScreen';

describe('GestationalAgeScreenScreen Component', () => {
  test('renders weeks and days inputs', async () => {
    const { getByTestId, getByText } = await renderMobile(<GestationalAgeScreenScreen />);

    expect(getByTestId('gestational-age-screen')).toBeTruthy();
    expect(getByTestId('weeks-input')).toBeTruthy();
    expect(getByTestId('days-input')).toBeTruthy();
    expect(getByText('Edad Gestacional al Nacer')).toBeTruthy();
  });

  test('submits valid gestational weeks and days', async () => {
    const onSubmitMock = jest.fn();
    const { getByTestId } = await renderMobile(
      <GestationalAgeScreenScreen
        initialWeeks={32}
        initialDays={4}
        onSubmitGestationalAge={onSubmitMock}
      />
    );

    fireEvent.press(getByTestId('continue-button'));

    expect(onSubmitMock).toHaveBeenCalledWith(32, 4);
  });
});
