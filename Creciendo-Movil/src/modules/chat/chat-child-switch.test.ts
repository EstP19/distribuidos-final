import { handleActiveChildSwitch } from './chat-child-switch';

describe('Chat Child Switch (CR-13-22)', () => {
  test('handleActiveChildSwitch cancels stream, clears active session and resets state', () => {
    const cancelStreamMock = jest.fn();
    const clearSessionMock = jest.fn();
    const clearDraftMock = jest.fn();

    const result = handleActiveChildSwitch({
      previousChildId: 'child-1',
      nextChildId: 'child-2',
      activeConversationId: 'c1',
      cancelActiveStream: cancelStreamMock,
      clearActiveSession: clearSessionMock,
      clearDraft: clearDraftMock,
    });

    expect(cancelStreamMock).toHaveBeenCalledWith('c1', 'child_switch');
    expect(clearSessionMock).toHaveBeenCalled();
    expect(clearDraftMock).toHaveBeenCalled();
    expect(result.switched).toBe(true);
    expect(result.targetChildId).toBe('child-2');
  });

  test('handleActiveChildSwitch does nothing if childId has not changed', () => {
    const cancelStreamMock = jest.fn();

    const result = handleActiveChildSwitch({
      previousChildId: 'child-1',
      nextChildId: 'child-1',
      activeConversationId: 'c1',
      cancelActiveStream: cancelStreamMock,
      clearActiveSession: jest.fn(),
      clearDraft: jest.fn(),
    });

    expect(cancelStreamMock).not.toHaveBeenCalled();
    expect(result.switched).toBe(false);
  });
});
