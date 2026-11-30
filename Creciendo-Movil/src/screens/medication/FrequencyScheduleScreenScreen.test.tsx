import React from 'react';
import { act, fireEvent } from '@testing-library/react-native';
import { renderMobile } from '../../../test/render';
import { FrequencyScheduleScreenScreen } from './FrequencyScheduleScreenScreen';

describe('FrequencyScheduleScreenScreen', () => {
  test('submits EVERY_N_HOURS interval correctly', async () => {
    const onContinue = jest.fn();
    const onBack = jest.fn();

    const { getByTestId } = await renderMobile(
      <FrequencyScheduleScreenScreen onContinue={onContinue} onBack={onBack} />
    );

    await act(async () => {
      fireEvent.changeText(getByTestId('every-n-hours-input'), '6');
    });

    await act(async () => {
      fireEvent.press(getByTestId('continue-btn'));
    });

    expect(onContinue).toHaveBeenCalledWith('EVERY_N_HOURS', 6);
  });

  test('submits SPECIFIC_TIMES_DAILY schedule correctly', async () => {
    const onContinue = jest.fn();

    const { getByTestId } = await renderMobile(
      <FrequencyScheduleScreenScreen onContinue={onContinue} />
    );

    await act(async () => {
      fireEvent.press(getByTestId('freq-type-SPECIFIC_TIMES_DAILY'));
    });

    await act(async () => {
      fireEvent.changeText(getByTestId('time1-input'), '09:00');
    });

    await act(async () => {
      fireEvent.changeText(getByTestId('time2-input'), '21:00');
    });

    await act(async () => {
      fireEvent.press(getByTestId('continue-btn'));
    });

    expect(onContinue).toHaveBeenCalledWith(
      'SPECIFIC_TIMES_DAILY',
      undefined,
      ['09:00', '21:00']
    );
  });
});
