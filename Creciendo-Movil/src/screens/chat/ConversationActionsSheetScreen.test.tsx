import React from 'react';
import { act, fireEvent } from '@testing-library/react-native';
import { renderMobile } from '@test/render';
import { ConversationActionsSheetScreen } from './ConversationActionsSheetScreen';

describe('ConversationActionsSheetScreen (CR-13-06)', () => {
  test('renders action options for a conversation', async () => {
    const { getByTestId, getByText } = await renderMobile(
      <ConversationActionsSheetScreen
        conversationTitle="Consulta vacunas"
        isPinned={false}
        isArchived={false}
      />
    );

    expect(getByTestId('conversation-actions-sheet')).toBeTruthy();
    expect(getByText(/Cambiar nombre/i)).toBeTruthy();
    expect(getByText(/Fijar conversación/i)).toBeTruthy();
    expect(getByText(/Archivar consulta/i)).toBeTruthy();
    expect(getByText(/Eliminar consulta/i)).toBeTruthy();
  });

  test('renders unpin when conversation is already pinned', async () => {
    const { getByText } = await renderMobile(
      <ConversationActionsSheetScreen
        conversationTitle="Consulta vacunas"
        isPinned={true}
        isArchived={false}
      />
    );

    expect(getByText(/Desfijar conversación/i)).toBeTruthy();
  });

  test('calls action callbacks when pressed', async () => {
    const onRenameMock = jest.fn();
    const onPinMock = jest.fn();
    const onDeleteMock = jest.fn();

    const { getByText } = await renderMobile(
      <ConversationActionsSheetScreen
        conversationTitle="Consulta vacunas"
        onRename={onRenameMock}
        onTogglePin={onPinMock}
        onDelete={onDeleteMock}
      />
    );

    await act(async () => {
      fireEvent.press(getByText(/Cambiar nombre/i));
    });
    expect(onRenameMock).toHaveBeenCalled();

    await act(async () => {
      fireEvent.press(getByText(/Fijar conversación/i));
    });
    expect(onPinMock).toHaveBeenCalled();

    await act(async () => {
      fireEvent.press(getByText(/Eliminar consulta/i));
    });
    expect(onDeleteMock).toHaveBeenCalled();
  });
});
