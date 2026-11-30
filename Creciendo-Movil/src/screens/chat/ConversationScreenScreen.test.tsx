import React from 'react';
import { act, fireEvent } from '@testing-library/react-native';
import { renderMobile } from '@test/render';
import { ConversationScreenScreen } from './ConversationScreenScreen';
import { Conversation, Message } from '../../modules/chat/chat-contracts';
import { AIConsentService } from '../../services/ai-consent-service';

// This unit renders one focused screen; production gets focus from Router.
jest.mock('expo-router', () => ({
  useFocusEffect: (effect: React.EffectCallback) => {
    const { useEffect } = jest.requireActual<typeof import('react')>('react');
    useEffect(effect, [effect]);
  },
}));

describe('ConversationScreenScreen (CR-13-12)', () => {
  beforeEach(() => {
    jest.spyOn(AIConsentService, 'hasAcceptedAIConsent').mockResolvedValue(false);
    jest.spyOn(AIConsentService, 'saveAIConsent').mockResolvedValue(undefined);
  });

  const dummyConv: Conversation = {
    id: 'c1',
    title: 'Consulta sobre alimentación',
    childId: 'child-1',
    careSpaceId: 'cs-1',
    guardianId: 'g-1',
    isPinned: false,
    isArchived: false,
    createdAt: '2026-08-24T10:00:00Z',
    updatedAt: '2026-08-24T10:00:00Z',
  };

  const dummyMessages: Message[] = [
    {
      id: 'm1',
      conversationId: 'c1',
      role: 'user',
      parts: [{ type: 'text', text: '¿Cuándo dar verduras a Mateo?' }],
      createdAt: '2026-08-24T10:00:00Z',
      status: 'sent',
    },
    {
      id: 'm2',
      conversationId: 'c1',
      role: 'assistant',
      parts: [{ type: 'text', text: 'A partir de los 6 meses de edad cumplidos.' }],
      createdAt: '2026-08-24T10:01:00Z',
      status: 'sent',
    },
  ];

  test('renders conversation title, messages, disclaimer, and composer', async () => {
    const { getByTestId, getByText } = await renderMobile(
      <ConversationScreenScreen
        conversation={dummyConv}
        messages={dummyMessages}
        childName="Mateo"
      />
    );

    expect(getByTestId('conversation-screen')).toBeTruthy();
    expect(getByText('Consulta sobre alimentación')).toBeTruthy();
    expect(getByText('¿Cuándo dar verduras a Mateo?')).toBeTruthy();
    expect(getByText('A partir de los 6 meses de edad cumplidos.')).toBeTruthy();
    expect(getByText(/Creciendo no emite diagnósticos médicos/i)).toBeTruthy();
  });

  test('calls onSendMessage when message is sent', async () => {
    jest.mocked(AIConsentService.hasAcceptedAIConsent).mockResolvedValue(true);
    const onSendMock = jest.fn();
    const { getByTestId } = await renderMobile(
      <ConversationScreenScreen
        conversation={dummyConv}
        messages={dummyMessages}
        aiConsentAccepted={true}
        onSendMessage={onSendMock}
      />
    );

    await act(async () => {
      fireEvent.changeText(getByTestId('chat-composer-input'), '¿Y la fruta?');
    });

    await act(async () => {
      fireEvent.press(getByTestId('chat-composer-send-button'));
    });

    expect(onSendMock).toHaveBeenCalledWith('¿Y la fruta?');
  });

  test('shows AI consent gate modal when not accepted and handles accept', async () => {
    const onAcceptMock = jest.fn();

    const { getByTestId } = await renderMobile(
      <ConversationScreenScreen
        conversation={dummyConv}
        messages={dummyMessages}
        aiConsentAccepted={false}
        onAcceptAIConsent={onAcceptMock}
      />
    );

    // Modal gate visible
    expect(getByTestId('ai-chat-consent-gate-modal')).toBeTruthy();
    expect(getByTestId('ai-consent-accept-button')).toBeTruthy();

    // Presionar Aceptar
    await act(async () => {
      fireEvent.press(getByTestId('ai-consent-accept-button'));
    });

    expect(onAcceptMock).toHaveBeenCalled();
  });

  test('handles decline on AI consent gate modal', async () => {
    const onDeclineMock = jest.fn();

    const { getByTestId } = await renderMobile(
      <ConversationScreenScreen
        conversation={dummyConv}
        messages={dummyMessages}
        aiConsentAccepted={false}
        onDeclineAIConsent={onDeclineMock}
      />
    );

    // Modal gate visible
    expect(getByTestId('ai-chat-consent-gate-modal')).toBeTruthy();
    expect(getByTestId('ai-consent-decline-button')).toBeTruthy();

    // Presionar Rechazar / Volver
    await act(async () => {
      fireEvent.press(getByTestId('ai-consent-decline-button'));
    });

    expect(onDeclineMock).toHaveBeenCalled();
  });

  test('disables composer and blocks sending when consent is not accepted', async () => {
    const onSendMock = jest.fn();
    const { getByTestId } = await renderMobile(
      <ConversationScreenScreen
        conversation={dummyConv}
        messages={dummyMessages}
        aiConsentAccepted={false}
        onSendMessage={onSendMock}
      />
    );

    const input = getByTestId('chat-composer-input');
    expect(input.props.editable).toBe(false);

    // Pressing send is disabled and does not call onSendMessage
    await act(async () => {
      fireEvent.press(getByTestId('chat-composer-send-button'));
    });

    expect(onSendMock).not.toHaveBeenCalled();
    expect(getByTestId('ai-chat-consent-gate-modal')).toBeTruthy();
  });
});

