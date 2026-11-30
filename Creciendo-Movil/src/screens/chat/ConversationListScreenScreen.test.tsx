import React from 'react';
import { fireEvent } from '@testing-library/react-native';
import { renderMobile } from '@test/render';
import { ConversationListScreenScreen } from './ConversationListScreenScreen';
import { Conversation } from '../../modules/chat/chat-contracts';

describe('ConversationListScreenScreen (CR-13-03)', () => {
  const sampleConversations: Conversation[] = [
    {
      id: 'conv-1',
      title: 'Consulta nutrición',
      childId: 'child-1',
      careSpaceId: 'cs-1',
      guardianId: 'g-1',
      isPinned: true,
      isArchived: false,
      createdAt: '2026-08-24T10:00:00Z',
      updatedAt: '2026-08-24T10:05:00Z',
      lastMessageSnippet: '¿Cómo dar papillas de verdura?',
    },
    {
      id: 'conv-2',
      title: 'Esquema de vacunas',
      childId: 'child-1',
      careSpaceId: 'cs-1',
      guardianId: 'g-1',
      isPinned: false,
      isArchived: false,
      createdAt: '2026-08-24T09:00:00Z',
      updatedAt: '2026-08-24T09:10:00Z',
      lastMessageSnippet: 'Vacuna de 6 meses recibida.',
    },
  ];

  test('renders conversation list with child name and pinned badge', async () => {
    const { getByTestId, getByText } = await renderMobile(
      <ConversationListScreenScreen
        childName="Mateo"
        conversations={sampleConversations}
      />
    );

    expect(getByTestId('conversation-list-screen')).toBeTruthy();
    expect(getByText('Consulta nutrición')).toBeTruthy();
    expect(getByText('Esquema de vacunas')).toBeTruthy();
    expect(getByText('Fijada')).toBeTruthy();
  });

  test('triggers onSelectConversation when item pressed', async () => {
    const onSelectMock = jest.fn();
    const { getByText } = await renderMobile(
      <ConversationListScreenScreen
        childName="Mateo"
        conversations={sampleConversations}
        onSelectConversation={onSelectMock}
      />
    );

    fireEvent.press(getByText('Consulta nutrición'));
    expect(onSelectMock).toHaveBeenCalledWith('conv-1');
  });

  test('triggers onNewConversation when create button pressed', async () => {
    const onNewMock = jest.fn();
    const { getByTestId } = await renderMobile(
      <ConversationListScreenScreen
        childName="Mateo"
        conversations={sampleConversations}
        onNewConversation={onNewMock}
      />
    );

    fireEvent.press(getByTestId('new-conversation-button'));
    expect(onNewMock).toHaveBeenCalled();
  });
});
