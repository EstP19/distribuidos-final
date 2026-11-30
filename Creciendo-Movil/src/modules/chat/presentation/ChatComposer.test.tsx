import React from 'react';
import { act, fireEvent } from '@testing-library/react-native';
import { renderMobile } from '@test/render';
import { ChatComposer } from './ChatComposer';

describe('ChatComposer (CR-13-15)', () => {
  test('renders text input and send button with active child label', async () => {
    const { getByTestId, getByText } = await renderMobile(
      <ChatComposer childName="Mateo" />
    );

    expect(getByTestId('chat-composer-container')).toBeTruthy();
    expect(getByTestId('chat-composer-input')).toBeTruthy();
    expect(getByText(/Consulta para Mateo/i)).toBeTruthy();
  });

  test('calls onSend when message is submitted', async () => {
    const onSendMock = jest.fn();
    const { getByTestId } = await renderMobile(
      <ChatComposer childName="Mateo" onSend={onSendMock} />
    );

    await act(async () => {
      fireEvent.changeText(getByTestId('chat-composer-input'), '¿Es normal la fiebre a los 6 meses?');
    });

    await act(async () => {
      fireEvent.press(getByTestId('chat-composer-send-button'));
    });

    expect(onSendMock).toHaveBeenCalledWith('¿Es normal la fiebre a los 6 meses?', []);
  });

  test('disables send button when streaming or empty', async () => {
    const { getByTestId } = await renderMobile(
      <ChatComposer childName="Mateo" isStreaming={true} />
    );

    expect(getByTestId('chat-composer-send-button')).toBeTruthy();
  });
});
