import React from 'react';
import { act, fireEvent } from '@testing-library/react-native';
import { renderMobile } from '../../../test/render';
import { MagicLinkScreenScreen } from './MagicLinkScreenScreen';

describe('MagicLinkScreenScreen Component', () => {
  test('renders email input and send button', async () => {
    const { getByTestId, getByText } = await renderMobile(<MagicLinkScreenScreen />);

    expect(getByTestId('email-input')).toBeTruthy();
    expect(getByText('Enviar Enlace Mágico')).toBeTruthy();
  });

  test('validates email format before sending request', async () => {
    const onRequestMock = jest.fn();
    const { getByTestId, getByText } = await renderMobile(
      <MagicLinkScreenScreen onRequestMagicLink={onRequestMock} />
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

  test('triggers magic link request and renders sent view with cooldown', async () => {
    const onRequestMock = jest.fn().mockResolvedValue(undefined);
    const { getByTestId, getByText } = await renderMobile(
      <MagicLinkScreenScreen onRequestMagicLink={onRequestMock} />
    );

    await act(async () => {
      fireEvent.changeText(getByTestId('email-input'), 'guardian@creciendo.app');
    });
    await act(async () => {
      fireEvent.press(getByTestId('submit-button'));
    });

    expect(onRequestMock).toHaveBeenCalledWith('guardian@creciendo.app');
    expect(getByText('¡Enlace enviado!')).toBeTruthy();
    expect(getByTestId('resend-button')).toBeTruthy();
  });
});
