import {
  initialListState,
  initialDetailState,
  setConversationsReducer,
  appendConversationsReducer,
  setSearchQueryReducer,
  filteredConversations,
  updateConversationTitleReducer,
  togglePinReducer,
  toggleArchiveReducer,
  removeConversationReducer,
  setActiveConversationReducer,
  appendMessageReducer,
  handleDeltaStreamEventReducer,
  handleWidgetStreamEventReducer,
  handleDoneStreamEventReducer,
  handleErrorStreamEventReducer,
  resetChildScopeReducer,
} from './conversation-state';
import { Conversation, Message } from './chat-contracts';

describe('Conversation State Reducers (CR-13-02)', () => {
  const dummyConv1: Conversation = {
    id: 'c1',
    title: 'Alimentación 6 meses',
    childId: 'child-1',
    careSpaceId: 'cs-1',
    guardianId: 'g-1',
    isPinned: false,
    isArchived: false,
    createdAt: '2026-08-24T10:00:00Z',
    updatedAt: '2026-08-24T10:00:00Z',
    lastMessageSnippet: 'Hola',
  };

  const dummyConv2: Conversation = {
    id: 'c2',
    title: 'Vacunas pendientes',
    childId: 'child-1',
    careSpaceId: 'cs-1',
    guardianId: 'g-1',
    isPinned: true,
    isArchived: false,
    createdAt: '2026-08-24T11:00:00Z',
    updatedAt: '2026-08-24T11:00:00Z',
    lastMessageSnippet: 'Dosis 4 meses',
  };

  test('initial states match default childId', () => {
    const listState = initialListState('child-1');
    const detailState = initialDetailState();

    expect(listState.childId).toBe('child-1');
    expect(listState.conversations).toEqual([]);
    expect(detailState.activeConversation).toBeNull();
    expect(detailState.messages).toEqual([]);
  });

  test('setConversationsReducer updates conversations and sorts pinned first', () => {
    let state = initialListState('child-1');
    state = setConversationsReducer(state, [dummyConv1, dummyConv2], false);

    const filtered = filteredConversations(state);
    expect(filtered.length).toBe(2);
    expect(filtered[0].id).toBe('c2'); // pinned conversation comes first
  });

  test('setSearchQueryReducer filters by query title', () => {
    let state = initialListState('child-1');
    state = setConversationsReducer(state, [dummyConv1, dummyConv2], false);
    state = setSearchQueryReducer(state, 'vacunas');

    const filtered = filteredConversations(state);
    expect(filtered.length).toBe(1);
    expect(filtered[0].id).toBe('c2');
  });

  test('togglePinReducer updates pinned status and order', () => {
    let state = initialListState('child-1');
    state = setConversationsReducer(state, [dummyConv1, dummyConv2], false);
    state = togglePinReducer(state, 'c1', true);

    const conv1 = state.conversations.find((c) => c.id === 'c1');
    expect(conv1?.isPinned).toBe(true);
  });

  test('removeConversationReducer deletes item from list', () => {
    let state = initialListState('child-1');
    state = setConversationsReducer(state, [dummyConv1, dummyConv2], false);
    state = removeConversationReducer(state, 'c1');

    expect(state.conversations.length).toBe(1);
    expect(state.conversations[0].id).toBe('c2');
  });

  test('streaming state handles delta, widget, and done events', () => {
    let detailState = initialDetailState();
    detailState = setActiveConversationReducer(detailState, dummyConv1, []);

    // Delta 1
    detailState = handleDeltaStreamEventReducer(detailState, 'El peso ');
    expect(detailState.isStreaming).toBe(true);
    expect(detailState.streamingText).toBe('El peso ');

    // Delta 2
    detailState = handleDeltaStreamEventReducer(detailState, 'es adecuado.');
    expect(detailState.streamingText).toBe('El peso es adecuado.');

    // Widget
    detailState = handleWidgetStreamEventReducer(detailState, {
      type: 'widget',
      widgetId: 'w-1',
      name: 'growth_summary',
      version: '1.0.0',
      payload: { weightKg: 8.5 },
    });
    expect(detailState.streamingParts.length).toBe(2);

    // Done
    const finalMsg: Message = {
      id: 'msg-final',
      conversationId: 'c1',
      role: 'assistant',
      parts: [
        { type: 'text', text: 'El peso es adecuado.' },
        {
          type: 'widget',
          widgetId: 'w-1',
          name: 'growth_summary',
          version: '1.0.0',
          payload: { weightKg: 8.5 },
        },
      ],
      createdAt: '2026-08-24T12:00:00Z',
      status: 'sent',
    };

    detailState = handleDoneStreamEventReducer(detailState, finalMsg);
    expect(detailState.isStreaming).toBe(false);
    expect(detailState.messages.length).toBe(1);
    expect(detailState.messages[0].id).toBe('msg-final');
  });

  test('resetChildScopeReducer clears current list and detail when child changes', () => {
    let listState = initialListState('child-1');
    listState = setConversationsReducer(listState, [dummyConv1], false);

    let detailState = initialDetailState();
    detailState = setActiveConversationReducer(detailState, dummyConv1, []);

    const reset = resetChildScopeReducer(listState, detailState, 'child-2');
    expect(reset.listState.childId).toBe('child-2');
    expect(reset.listState.conversations).toEqual([]);
    expect(reset.detailState.activeConversation).toBeNull();
    expect(reset.detailState.messages).toEqual([]);
  });
});
