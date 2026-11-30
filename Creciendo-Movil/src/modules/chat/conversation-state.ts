import {
  Conversation,
  Message,
  UIPart,
  WidgetPart,
  Attachment,
} from './chat-contracts';

export interface ConversationListState {
  conversations: Conversation[];
  searchQuery: string;
  isLoading: boolean;
  isRefreshing: boolean;
  error: string | null;
  cursor?: string;
  hasMore: boolean;
  childId: string | null;
}

export interface ConversationDetailState {
  activeConversation: Conversation | null;
  messages: Message[];
  draftText: string;
  draftAttachments: Attachment[];
  isStreaming: boolean;
  streamingMessageId: string | null;
  streamingText: string;
  streamingParts: UIPart[];
  error: string | null;
}

export function initialListState(childId: string | null = null): ConversationListState {
  return {
    conversations: [],
    searchQuery: '',
    isLoading: false,
    isRefreshing: false,
    error: null,
    cursor: undefined,
    hasMore: false,
    childId,
  };
}

export function initialDetailState(): ConversationDetailState {
  return {
    activeConversation: null,
    messages: [],
    draftText: '',
    draftAttachments: [],
    isStreaming: false,
    streamingMessageId: null,
    streamingText: '',
    streamingParts: [],
    error: null,
  };
}

export function setConversationsReducer(
  state: ConversationListState,
  conversations: Conversation[],
  hasMore: boolean,
  cursor?: string
): ConversationListState {
  return {
    ...state,
    conversations,
    hasMore,
    cursor,
    isLoading: false,
    isRefreshing: false,
    error: null,
  };
}

export function appendConversationsReducer(
  state: ConversationListState,
  newConversations: Conversation[],
  hasMore: boolean,
  cursor?: string
): ConversationListState {
  const existingIds = new Set(state.conversations.map((c) => c.id));
  const uniqueNew = newConversations.filter((c) => !existingIds.has(c.id));

  return {
    ...state,
    conversations: [...state.conversations, ...uniqueNew],
    hasMore,
    cursor,
    isLoading: false,
    error: null,
  };
}

export function setSearchQueryReducer(
  state: ConversationListState,
  query: string
): ConversationListState {
  return {
    ...state,
    searchQuery: query,
  };
}

export function filteredConversations(state: ConversationListState): Conversation[] {
  let list = [...state.conversations];

  if (state.searchQuery.trim().length > 0) {
    const q = state.searchQuery.toLowerCase();
    list = list.filter(
      (c) =>
        c.title.toLowerCase().includes(q) ||
        (c.lastMessageSnippet && c.lastMessageSnippet.toLowerCase().includes(q))
    );
  }

  // Sort: pinned first, then by updatedAt descending
  return list.sort((a, b) => {
    if (a.isPinned && !b.isPinned) return -1;
    if (!a.isPinned && b.isPinned) return 1;
    return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
  });
}

export function updateConversationTitleReducer(
  state: ConversationListState,
  conversationId: string,
  title: string
): ConversationListState {
  return {
    ...state,
    conversations: state.conversations.map((c) =>
      c.id === conversationId ? { ...c, title, updatedAt: new Date().toISOString() } : c
    ),
  };
}

export function togglePinReducer(
  state: ConversationListState,
  conversationId: string,
  isPinned: boolean
): ConversationListState {
  return {
    ...state,
    conversations: state.conversations.map((c) =>
      c.id === conversationId ? { ...c, isPinned } : c
    ),
  };
}

export function toggleArchiveReducer(
  state: ConversationListState,
  conversationId: string,
  isArchived: boolean
): ConversationListState {
  return {
    ...state,
    conversations: state.conversations.map((c) =>
      c.id === conversationId ? { ...c, isArchived } : c
    ),
  };
}

export function removeConversationReducer(
  state: ConversationListState,
  conversationId: string
): ConversationListState {
  return {
    ...state,
    conversations: state.conversations.filter((c) => c.id !== conversationId),
  };
}

export function setActiveConversationReducer(
  state: ConversationDetailState,
  conversation: Conversation | null,
  initialMessages: Message[] = []
): ConversationDetailState {
  return {
    ...initialDetailState(),
    activeConversation: conversation,
    messages: initialMessages,
  };
}

export function appendMessageReducer(
  state: ConversationDetailState,
  message: Message
): ConversationDetailState {
  const exists = state.messages.some((m) => m.id === message.id);
  if (exists) {
    return {
      ...state,
      messages: state.messages.map((m) => (m.id === message.id ? message : m)),
    };
  }
  return {
    ...state,
    messages: [...state.messages, message],
  };
}

export function updateMessageReducer(
  state: ConversationDetailState,
  messageId: string,
  updater: (msg: Message) => Message
): ConversationDetailState {
  return {
    ...state,
    messages: state.messages.map((m) => (m.id === messageId ? updater(m) : m)),
  };
}

export function handleDeltaStreamEventReducer(
  state: ConversationDetailState,
  deltaText?: string,
  part?: UIPart
): ConversationDetailState {
  const newStreamingText = state.streamingText + (deltaText ?? '');
  let newParts = [...state.streamingParts];

  if (part) {
    newParts.push(part);
  } else if (deltaText) {
    if (newParts.length > 0 && newParts[0].type === 'text') {
      newParts[0] = { ...newParts[0], text: newParts[0].text + deltaText };
    } else if (newParts.length === 0) {
      newParts.push({ type: 'text', text: newStreamingText });
    }
  }

  return {
    ...state,
    isStreaming: true,
    streamingText: newStreamingText,
    streamingParts: newParts,
  };
}

export function handleWidgetStreamEventReducer(
  state: ConversationDetailState,
  widget: WidgetPart
): ConversationDetailState {
  return {
    ...state,
    isStreaming: true,
    streamingParts: [...state.streamingParts, widget],
  };
}

export function handleDoneStreamEventReducer(
  state: ConversationDetailState,
  finalMessage?: Message
): ConversationDetailState {
  let updatedMessages = [...state.messages];

  if (finalMessage) {
    const existingIdx = updatedMessages.findIndex((m) => m.id === finalMessage.id);
    if (existingIdx >= 0) {
      updatedMessages[existingIdx] = finalMessage;
    } else {
      updatedMessages.push(finalMessage);
    }
  } else if (state.streamingParts.length > 0) {
    const constructedMsg: Message = {
      id: state.streamingMessageId || `msg-${Date.now()}`,
      conversationId: state.activeConversation?.id || '',
      role: 'assistant',
      parts: state.streamingParts,
      createdAt: new Date().toISOString(),
      status: 'sent',
    };
    updatedMessages.push(constructedMsg);
  }

  return {
    ...state,
    isStreaming: false,
    streamingMessageId: null,
    streamingText: '',
    streamingParts: [],
    messages: updatedMessages,
  };
}

export function handleErrorStreamEventReducer(
  state: ConversationDetailState,
  errorMsg: string
): ConversationDetailState {
  return {
    ...state,
    isStreaming: false,
    streamingMessageId: null,
    streamingText: '',
    streamingParts: [],
    error: errorMsg,
  };
}

export function resetChildScopeReducer(
  listState: ConversationListState,
  detailState: ConversationDetailState,
  newChildId: string | null
): { listState: ConversationListState; detailState: ConversationDetailState } {
  return {
    listState: initialListState(newChildId),
    detailState: initialDetailState(),
  };
}
