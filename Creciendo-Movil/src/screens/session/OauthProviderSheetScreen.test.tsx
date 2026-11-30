import React from 'react';
import { act, fireEvent } from '@testing-library/react-native';
import { renderMobile } from '../../../test/render';
import { OauthProviderSheetScreen } from './OauthProviderSheetScreen';

describe('OauthProviderSheetScreen Component', () => {
  test('renders Google and Apple provider buttons', async () => {
    const { getByTestId, getByText, queryByText } = await renderMobile(
      <OauthProviderSheetScreen />
    );

    expect(getByTestId('google-provider-button')).toBeTruthy();
    expect(getByTestId('apple-provider-button')).toBeTruthy();
    expect(getByText('Continuar con Google')).toBeTruthy();
    expect(getByText('Continuar con Apple')).toBeTruthy();
    expect(queryByText('Continuar con GitHub')).toBeNull();
  });

  test('triggers Google selection', async () => {
    const onSelectMock = jest.fn().mockResolvedValue(undefined);
    const { getByTestId } = await renderMobile(
      <OauthProviderSheetScreen onSelectProvider={onSelectMock} />
    );

    await act(async () => {
      fireEvent.press(getByTestId('google-provider-button'));
    });

    expect(onSelectMock).toHaveBeenCalledWith('google');
  });

  test('handles user cancellation error safely', async () => {
    const cancellationError = new Error('User cancelled auth flow');
    cancellationError.name = 'UserCancellationError';
    const onSelectMock = jest.fn().mockRejectedValue(cancellationError);

    const { getByTestId, getByText } = await renderMobile(
      <OauthProviderSheetScreen onSelectProvider={onSelectMock} />
    );

    await act(async () => {
      fireEvent.press(getByTestId('apple-provider-button'));
    });

    expect(getByText('El inicio de sesión fue cancelado.')).toBeTruthy();
  });
});
