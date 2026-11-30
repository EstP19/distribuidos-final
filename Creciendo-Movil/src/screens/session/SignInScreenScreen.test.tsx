import React from 'react';
import { act, fireEvent } from '@testing-library/react-native';
import { renderMobile } from '../../../test/render';
import { SignInScreenScreen } from './SignInScreenScreen';

describe('SignInScreenScreen Component', () => {
  test('renders email and password inputs and submit button', async () => {
    const { getByTestId, getAllByText } = await renderMobile(<SignInScreenScreen />);

    expect(getByTestId('email-input')).toBeTruthy();
    expect(getByTestId('password-input')).toBeTruthy();
    expect(getAllByText(/Ingresar|Iniciar Sesión/i).length).toBeGreaterThan(0);
  });

  test('validates email format before triggering submission', async () => {
    const onSignInMock = jest.fn();
    const { getByTestId, getByText } = await renderMobile(
      <SignInScreenScreen onSignIn={onSignInMock} />
    );

    await act(async () => {
      fireEvent.changeText(getByTestId('email-input'), 'invalid-email');
    });

    await act(async () => {
      fireEvent.press(getByTestId('submit-button'));
    });

    expect(getByText('Por favor ingresa un correo electrónico válido.')).toBeTruthy();
    expect(onSignInMock).not.toHaveBeenCalled();
  });

  test('submits valid credentials cleanly', async () => {
    const onSignInMock = jest.fn().mockResolvedValue(undefined);
    const { getByTestId } = await renderMobile(
      <SignInScreenScreen onSignIn={onSignInMock} />
    );

    await act(async () => {
      fireEvent.changeText(getByTestId('email-input'), 'guardian@creciendo.app');
    });

    await act(async () => {
      fireEvent.changeText(getByTestId('password-input'), 'securePassword123');
    });

    await act(async () => {
      fireEvent.press(getByTestId('submit-button'));
    });

    expect(onSignInMock).toHaveBeenCalledWith('guardian@creciendo.app', 'securePassword123');
  });
});
