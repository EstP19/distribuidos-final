import React from 'react';
import { act, fireEvent } from '@testing-library/react-native';
import { renderMobile } from '../../../test/render';
import { SessionExpiredScreenScreen } from './SessionExpiredScreenScreen';

describe('SessionExpiredScreenScreen Component', () => {
  test('renders session expired title and message', async () => {
    const { getByTestId, getByText } = await renderMobile(<SessionExpiredScreenScreen />);

    expect(getByTestId('session-expired-screen')).toBeTruthy();
    expect(getByText('Sesión Expirada')).toBeTruthy();
    expect(getByText('Iniciar Sesión Nuevamente')).toBeTruthy();
  });

  test('triggers reauthenticate callback when button is pressed', async () => {
    const onReauthMock = jest.fn();
    const { getByTestId } = await renderMobile(
      <SessionExpiredScreenScreen onReauthenticate={onReauthMock} />
    );

    await act(async () => {
      fireEvent.press(getByTestId('reauthenticate-button'));
    });

    expect(onReauthMock).toHaveBeenCalledTimes(1);
  });
});
