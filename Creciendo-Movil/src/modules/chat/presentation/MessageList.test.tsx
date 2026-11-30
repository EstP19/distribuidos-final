import React from 'react';
import { renderMobile } from '@test/render';
import { MessageList } from './MessageList';
import { Message } from '../chat-contracts';

describe('MessageList (CR-13-13)', () => {
  const dummyMessages: Message[] = [
    {
      id: 'm1',
      conversationId: 'c1',
      role: 'user',
      parts: [{ type: 'text', text: '¿Cuándo vacunarlo?' }],
      createdAt: '2026-08-24T10:00:00Z',
      status: 'sent',
    },
    {
      id: 'm2',
      conversationId: 'c1',
      role: 'assistant',
      parts: [{ type: 'text', text: 'Revisa el calendario ACIP/PAI.' }],
      createdAt: '2026-08-24T10:01:00Z',
      status: 'sent',
    },
  ];

  test('renders FlatList with messages and accessibility attributes', async () => {
    const { getByTestId, getByText } = await renderMobile(
      <MessageList messages={dummyMessages} />
    );

    expect(getByTestId('chat-message-list')).toBeTruthy();
    expect(getByText('¿Cuándo vacunarlo?')).toBeTruthy();
    expect(getByText('Revisa el calendario ACIP/PAI.')).toBeTruthy();
  });

  test('renders streaming footer indicator when isStreaming is true', async () => {
    const { getByText } = await renderMobile(
      <MessageList messages={dummyMessages} isStreaming={true} streamingText="Generando..." />
    );

    expect(getByText(/Generando.../i)).toBeTruthy();
  });
});
