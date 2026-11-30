import React from 'react';
import { act, fireEvent } from '@testing-library/react-native';
import { renderMobile } from '../../../test/render';
import { TimezoneScreenScreen } from './TimezoneScreenScreen';

describe('TimezoneScreenScreen Component', () => {
  test('renders timezone title, input, and suggestion pills', async () => {
    const { getByTestId, getByText } = await renderMobile(<TimezoneScreenScreen />);

    expect(getByTestId('timezone-screen')).toBeTruthy();
    expect(getByText('Zona Horaria')).toBeTruthy();
    expect(getByTestId('timezone-input')).toBeTruthy();
    expect(getByTestId('tz-pill-America/Bogota')).toBeTruthy();
  });

  test('updates timezone when suggestion pill is pressed', async () => {
    const onSelectMock = jest.fn();
    const { getByTestId } = await renderMobile(
      <TimezoneScreenScreen onSelectTimezone={onSelectMock} />
    );

    await act(async () => {
      fireEvent.press(getByTestId('tz-pill-America/New_York'));
    });

    expect(onSelectMock).toHaveBeenCalledWith('America/New_York');
  });
});
