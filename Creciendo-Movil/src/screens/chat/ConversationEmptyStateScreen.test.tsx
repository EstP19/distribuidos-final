import React from 'react';
import { act, fireEvent } from '@testing-library/react-native';
import { renderMobile } from '@test/render';
import { ConversationEmptyStateScreen } from './ConversationEmptyStateScreen';

describe('ConversationEmptyStateScreen (CR-13-04)', () => {
  test('renders pediatric disclaimer and suggested prompt pills', async () => {
    const { getByTestId, getByText } = await renderMobile(
      <ConversationEmptyStateScreen childName="Mateo" />
    );

    expect(getByTestId('conversation-empty-state-screen')).toBeTruthy();
    expect(getByText(/Creciendo no emite diagnósticos médicos/i)).toBeTruthy();
    expect(getByText(/Orientación sobre la alimentación/i)).toBeTruthy();
  });

  test('selecting a suggested prompt pill calls onSelectPrompt', async () => {
    const onSelectPromptMock = jest.fn();
    const { getByText } = await renderMobile(
      <ConversationEmptyStateScreen
        childName="Mateo"
        onSelectPrompt={onSelectPromptMock}
      />
    );

    await act(async () => {
      fireEvent.press(getByText('Orientación sobre la alimentación'));
    });
    expect(onSelectPromptMock).toHaveBeenCalledWith('Orientación sobre la alimentación');
  });

  test('submitting text in input calls onSubmitFirstMessage', async () => {
    const onSubmitMock = jest.fn();
    const { getByTestId } = await renderMobile(
      <ConversationEmptyStateScreen
        childName="Mateo"
        onSubmitFirstMessage={onSubmitMock}
      />
    );

    await act(async () => {
      fireEvent.changeText(getByTestId('first-message-input'), '¿Cuándo debo iniciar la alimentación complementaria?');
    });

    await act(async () => {
      fireEvent.press(getByTestId('send-first-message-button'));
    });

    expect(onSubmitMock).toHaveBeenCalledWith('¿Cuándo debo iniciar la alimentación complementaria?');
  });
});
