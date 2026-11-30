import React from 'react';
import { act, fireEvent } from '@testing-library/react-native';
import { renderMobile } from '../../../test/render';
import { AuthWelcomeScreen } from './AuthWelcomeScreen';

describe('AuthWelcomeScreen Component', () => {
  test('renders logo, title, subtitle and action buttons', async () => {
    const { getByTestId, getByText } = await renderMobile(<AuthWelcomeScreen />);

    expect(getByTestId('auth-welcome-screen')).toBeTruthy();
    expect(getByTestId('creciendo-plant-logo')).toBeTruthy();
    expect(getByText('Tu espacio para crecer día a día')).toBeTruthy();
    expect(getByTestId('welcome-sign-in-button')).toBeTruthy();
    expect(getByTestId('welcome-sign-up-button')).toBeTruthy();
  });

  test('navigates to sign in when clicking Iniciar Sesión', async () => {
    const onSignInMock = jest.fn();
    const { getByTestId } = await renderMobile(
      <AuthWelcomeScreen onNavigateSignIn={onSignInMock} />
    );

    await act(async () => {
      fireEvent.press(getByTestId('welcome-sign-in-button'));
    });

    expect(onSignInMock).toHaveBeenCalledTimes(1);
  });

  test('navigates to sign up when clicking Crear una cuenta nueva', async () => {
    const onSignUpMock = jest.fn();
    const { getByTestId } = await renderMobile(
      <AuthWelcomeScreen onNavigateSignUp={onSignUpMock} />
    );

    await act(async () => {
      fireEvent.press(getByTestId('welcome-sign-up-button'));
    });

    expect(onSignUpMock).toHaveBeenCalledTimes(1);
  });
});
