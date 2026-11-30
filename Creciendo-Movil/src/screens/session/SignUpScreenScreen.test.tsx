import React from 'react';
import { act, fireEvent } from '@testing-library/react-native';
import { renderMobile } from '../../../test/render';
import { SignUpScreenScreen } from './SignUpScreenScreen';

describe('SignUpScreenScreen Component', () => {
  test('renders registration inputs and submit button', async () => {
    const { getByTestId, getByText } = await renderMobile(<SignUpScreenScreen />);

    expect(getByTestId('fullname-input')).toBeTruthy();
    expect(getByTestId('email-input')).toBeTruthy();
    expect(getByTestId('password-input')).toBeTruthy();
    expect(getByTestId('submit-button')).toBeTruthy();
  });

  test('validates email format before triggering submission', async () => {
    const onSignUpMock = jest.fn();
    const { getByTestId, getByText } = await renderMobile(
      <SignUpScreenScreen onSignUp={onSignUpMock} />
    );

    await act(async () => {
      fireEvent.changeText(getByTestId('email-input'), 'invalid-email');
    });
    await act(async () => {
      fireEvent.changeText(getByTestId('password-input'), 'password123');
    });
    await act(async () => {
      fireEvent.press(getByTestId('submit-button'));
    });

    expect(getByText('Por favor ingresa un correo electrónico válido.')).toBeTruthy();
    expect(onSignUpMock).not.toHaveBeenCalled();
  });

  test('submits valid registration and shows success confirmation view', async () => {
    const onSignUpMock = jest.fn().mockResolvedValue(undefined);
    const { getByTestId, getByText } = await renderMobile(
      <SignUpScreenScreen onSignUp={onSignUpMock} />
    );

    await act(async () => {
      fireEvent.changeText(getByTestId('fullname-input'), 'María García');
    });
    await act(async () => {
      fireEvent.changeText(getByTestId('email-input'), 'newguardian@creciendo.app');
    });
    await act(async () => {
      fireEvent.changeText(getByTestId('password-input'), 'securePass123');
    });
    await act(async () => {
      fireEvent.press(getByTestId('submit-button'));
    });

    expect(onSignUpMock).toHaveBeenCalledWith('newguardian@creciendo.app', 'securePass123', 'María García', 'Colombia', true);
    expect(getByText('¡Cuenta creada!')).toBeTruthy();
  });
});
