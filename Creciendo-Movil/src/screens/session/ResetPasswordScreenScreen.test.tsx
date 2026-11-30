import React from 'react';
import { act, fireEvent } from '@testing-library/react-native';
import { renderMobile } from '../../../test/render';
import { ResetPasswordScreenScreen } from './ResetPasswordScreenScreen';

describe('ResetPasswordScreenScreen Component', () => {
  test('renders password inputs and update button', async () => {
    const { getByTestId, getByText } = await renderMobile(<ResetPasswordScreenScreen />);

    expect(getByTestId('new-password-input')).toBeTruthy();
    expect(getByTestId('confirm-new-password-input')).toBeTruthy();
    expect(getByText('Guardar Nueva Contraseña')).toBeTruthy();
  });

  test('renders error view when recovery session is invalid', async () => {
    const { getByText } = await renderMobile(
      <ResetPasswordScreenScreen isValidRecoverySession={false} />
    );

    expect(getByText('Enlace Expirado o Inválido')).toBeTruthy();
    expect(getByText('Solicitar Nuevo Enlace')).toBeTruthy();
  });

  test('validates password match before triggering password update', async () => {
    const onResetMock = jest.fn();
    const { getByTestId, getByText } = await renderMobile(
      <ResetPasswordScreenScreen onResetPassword={onResetMock} />
    );

    await act(async () => {
      fireEvent.changeText(getByTestId('new-password-input'), 'newSecretPass123');
    });
    await act(async () => {
      fireEvent.changeText(getByTestId('confirm-new-password-input'), 'mismatchPass');
    });
    await act(async () => {
      fireEvent.press(getByTestId('submit-button'));
    });

    expect(getByText('Las contraseñas no coinciden.')).toBeTruthy();
    expect(onResetMock).not.toHaveBeenCalled();
  });

  test('submits new password and renders success view', async () => {
    const onResetMock = jest.fn().mockResolvedValue(undefined);
    const { getByTestId, getByText } = await renderMobile(
      <ResetPasswordScreenScreen onResetPassword={onResetMock} />
    );

    await act(async () => {
      fireEvent.changeText(getByTestId('new-password-input'), 'newSecretPass123');
    });
    await act(async () => {
      fireEvent.changeText(getByTestId('confirm-new-password-input'), 'newSecretPass123');
    });
    await act(async () => {
      fireEvent.press(getByTestId('submit-button'));
    });

    expect(onResetMock).toHaveBeenCalledWith('newSecretPass123');
    expect(getByText('¡Contraseña Actualizada!')).toBeTruthy();
  });
});
