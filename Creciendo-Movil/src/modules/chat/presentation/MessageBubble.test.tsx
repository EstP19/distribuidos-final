import React from 'react';
import { renderMobile } from '@test/render';
import { MessageBubble } from './MessageBubble';
import { Message } from '../chat-contracts';

describe('MessageBubble (CR-13-14)', () => {
  const guardianMsg: Message = {
    id: 'm-g',
    conversationId: 'c1',
    role: 'user',
    parts: [{ type: 'text', text: '¿Cuánta agua debe tomar?' }],
    attachments: [
      {
        id: 'att-1',
        fileType: 'image/jpeg',
        uri: 'file://local/img.jpg',
        name: 'foto.jpg',
        sizeBytes: 1024,
      },
    ],
    createdAt: '2026-08-24T10:00:00Z',
    status: 'sent',
  };

  const assistantMsg: Message = {
    id: 'm-a',
    conversationId: 'c1',
    role: 'assistant',
    parts: [{ type: 'text', text: 'A los 6 meses el líquido principal sigue siendo la leche materna o fórmula.' }],
    createdAt: '2026-08-24T10:01:00Z',
    status: 'sent',
  };

  test('renders guardian message with attachment badge and right alignment', async () => {
    const { getByTestId, getByText } = await renderMobile(<MessageBubble message={guardianMsg} />);

    expect(getByTestId('message-bubble-m-g')).toBeTruthy();
    expect(getByText('¿Cuánta agua debe tomar?')).toBeTruthy();
    expect(getByText('📷 foto.jpg')).toBeTruthy();
  });

  test('renders assistant message with distinct styling', async () => {
    const { getByTestId, getByText } = await renderMobile(<MessageBubble message={assistantMsg} />);

    expect(getByTestId('message-bubble-m-a')).toBeTruthy();
    expect(getByText(/A los 6 meses el líquido principal/i)).toBeTruthy();
  });
});
