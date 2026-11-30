import React from 'react';
import { act, fireEvent } from '@testing-library/react-native';
import { renderMobile } from '../../../test/render';
import { DatesTimezoneScreenScreen } from './DatesTimezoneScreenScreen';

describe('DatesTimezoneScreenScreen', () => {
  test('submits start date, end date, and timezone', async () => {
    const onContinue = jest.fn();
    const onBack = jest.fn();

    const { getByTestId } = await renderMobile(
      <DatesTimezoneScreenScreen onContinue={onContinue} onBack={onBack} />
    );

    await act(async () => {
      fireEvent.changeText(getByTestId('start-date-input'), '2026-03-05');
    });

    await act(async () => {
      fireEvent.changeText(getByTestId('end-date-input'), '2026-03-12');
    });

    await act(async () => {
      fireEvent.changeText(getByTestId('timezone-input'), 'America/Bogota');
    });

    await act(async () => {
      fireEvent.press(getByTestId('continue-btn'));
    });

    expect(onContinue).toHaveBeenCalledWith(
      '2026-03-05',
      '2026-03-12',
      'America/Bogota'
    );

    await act(async () => {
      fireEvent.press(getByTestId('back-btn'));
    });
    expect(onBack).toHaveBeenCalled();
  });
});
