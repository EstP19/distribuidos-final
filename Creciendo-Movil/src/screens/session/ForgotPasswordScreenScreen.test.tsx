import React from 'react';
import { act, fireEvent } from '@testing-library/react-native';
import { renderMobile } from '../../../test/render';
import { ForgotPasswordScreenScreen } from './ForgotPasswordScreenScreen';

describe('ForgotPasswordScreenScreen Component', () => {
  test('renders email input and submit button', async () => {
    const { getByTestId, getByText } = await renderMobile(<ForgotPasswordScreenScreen />);

    expect(getByTestId('email-input')).toBeTruthy();
    expect(getByText('Enviar Instrucciones')).toBeTruthy();
  });

  test('validates email format before sending reset request', async () => {
    const onRequestMock = jest.fn();
    const { getByTestId, getByText } = await renderMobile(
      <ForgotPasswordScreenScreen onRequestPasswordReset={onRequestMock} />
    );

    await act(async () => {
      fireEvent.changeText(getByTestId('email-input'), 'invalid-email');
    });
    await act(async () => {
      fireEvent.press(getByTestId('submit-button'));
    });

    expect(getByText('Por favor ingresa un correo electrónico válido.')).toBeTruthy();
    expect(onRequestMock).not.toHaveBeenCalled();
  });

  test('triggers reset request and renders confirmation message maintaining privacy', async () => {
    const onRequestMock = jest.fn().mockResolvedValue(undefined);
    const { getByTestId, getByText } = await renderMobile(
      <ForgotPasswordScreenScreen onRequestPasswordReset={onRequestMock} />
    );

    await act(async () => {
      fireEvent.changeText(getByTestId('email-input'), 'guardian@creciendo.app');
    });
    await act(async () => {
      fireEvent.press(getByTestId('submit-button'));
    });

    expect(onRequestMock).toHaveBeenCalledWith('guardian@creciendo.app');
    expect(getByText('Instrucciones enviadas')).toBeTruthy();
  });
});
