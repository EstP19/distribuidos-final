export interface Conversation {
  id: string;
  title: string;
  childId: string;
  careSpaceId: string;
  guardianId: string;
  isPinned: boolean;
  isArchived: boolean;
  createdAt: string;
  updatedAt: string;
  lastMessageSnippet?: string;
}

export type MessageRole = 'user' | 'assistant' | 'system';

export interface Attachment {
  id: string;
  fileType: string;
  uri: string;
  name: string;
  sizeBytes: number;
}

export interface TextPart {
  type: 'text';
  text: string;
}

export interface WidgetPart {
  type: 'widget';
  widgetId: string;
  name: string;
  version: string;
  payload: Record<string, unknown>;
}

export interface ToolCallPart {
  type: 'tool_call';
  toolId: string;
  toolName: string;
  args: Record<string, unknown>;
  status: 'pending' | 'completed' | 'failed';
}

export interface SourceItem {
  title: string;
  url?: string;
  citation: string;
}

export interface SourceListPart {
  type: 'sources';
  sources: SourceItem[];
}

export type UIPart = TextPart | WidgetPart | ToolCallPart | SourceListPart;

export type MessageStatus = 'pending' | 'streaming' | 'sent' | 'error';

export interface Message {
  id: string;
  conversationId: string;
  role: MessageRole;
  parts: UIPart[];
  attachments?: Attachment[];
  createdAt: string;
  status: MessageStatus;
  idempotencyKey?: string;
}

export interface DeltaStreamEvent {
  event: 'delta';
  conversationId: string;
  messageId: string;
  deltaText?: string;
  part?: UIPart;
}

export interface WidgetStreamEvent {
  event: 'widget';
  conversationId: string;
  messageId: string;
  widget: WidgetPart;
}

export interface DoneStreamEvent {
  event: 'done';
  conversationId: string;
  messageId: string;
  finalMessage?: Message;
}

export interface ErrorStreamEvent {
  event: 'error';
  conversationId: string;
  messageId?: string;
  error: {
    code: string;
    message: string;
    safeMessage: string;
  };
}

export interface CancellationStreamEvent {
  event: 'cancellation';
  conversationId: string;
  messageId?: string;
  reason: string;
}

export type StreamEvent =
  | DeltaStreamEvent
  | WidgetStreamEvent
  | DoneStreamEvent
  | ErrorStreamEvent
  | CancellationStreamEvent;

export interface ConversationPagination {
  conversations: Conversation[];
  hasMore: boolean;
  cursor?: string;
}

export function parseConversation(data: unknown): Conversation | null {
  if (!data || typeof data !== 'object') return null;
  const obj = data as Record<string, unknown>;

  if (
    typeof obj.id !== 'string' ||
    typeof obj.title !== 'string' ||
    typeof obj.childId !== 'string' ||
    typeof obj.careSpaceId !== 'string' ||
    typeof obj.guardianId !== 'string' ||
    typeof obj.isPinned !== 'boolean' ||
    typeof obj.isArchived !== 'boolean' ||
    typeof obj.createdAt !== 'string' ||
    typeof obj.updatedAt !== 'string'
  ) {
    return null;
  }

  return {
    id: obj.id,
    title: obj.title,
    childId: obj.childId,
    careSpaceId: obj.careSpaceId,
    guardianId: obj.guardianId,
    isPinned: obj.isPinned,
    isArchived: obj.isArchived,
    createdAt: obj.createdAt,
    updatedAt: obj.updatedAt,
    lastMessageSnippet: typeof obj.lastMessageSnippet === 'string' ? obj.lastMessageSnippet : undefined,
  };
}

export function parseUIPart(data: unknown): UIPart | null {
  if (!data || typeof data !== 'object') return null;
  const obj = data as Record<string, unknown>;

  if (obj.type === 'text' && typeof obj.text === 'string') {
    return { type: 'text', text: obj.text };
  }

  if (
    (obj.type === 'widget' || obj.type === 'ui-part' || typeof obj.kind === 'string') &&
    (typeof obj.name === 'string' || typeof obj.kind === 'string' || typeof obj.version === 'string')
  ) {
    return {
      type: 'widget',
      widgetId: typeof obj.widgetId === 'string' ? obj.widgetId : typeof obj.id === 'string' ? obj.id : `w_${Date.now()}`,
      name: (obj.name || obj.kind || obj.version || 'widget') as string,
      version: (obj.version || '1.0.0') as string,
      payload: (obj.payload || obj.data || {}) as Record<string, unknown>,
    };
  }

  if (
    obj.type === 'tool_call' &&
    typeof obj.toolId === 'string' &&
    typeof obj.toolName === 'string' &&
    obj.args &&
    typeof obj.args === 'object' &&
    (obj.status === 'pending' || obj.status === 'completed' || obj.status === 'failed')
  ) {
    return {
      type: 'tool_call',
      toolId: obj.toolId,
      toolName: obj.toolName,
      args: obj.args as Record<string, unknown>,
      status: obj.status,
    };
  }

  if (obj.type === 'sources' && Array.isArray(obj.sources)) {
    const validSources: SourceItem[] = [];
    for (const item of obj.sources) {
      if (item && typeof item === 'object' && typeof item.title === 'string' && typeof item.citation === 'string') {
        validSources.push({
          title: item.title,
          url: typeof item.url === 'string' ? item.url : undefined,
          citation: item.citation,
        });
      }
    }
    return { type: 'sources', sources: validSources };
  }

  return null;
}

export function parseAttachment(data: unknown): Attachment | null {
  if (!data || typeof data !== 'object') return null;
  const obj = data as Record<string, unknown>;

  if (
    typeof obj.id !== 'string' ||
    typeof obj.fileType !== 'string' ||
    typeof obj.uri !== 'string' ||
    typeof obj.name !== 'string' ||
    typeof obj.sizeBytes !== 'number'
  ) {
    return null;
  }

  return {
    id: obj.id,
    fileType: obj.fileType,
    uri: obj.uri,
    name: obj.name,
    sizeBytes: obj.sizeBytes,
  };
}

export function parseMessage(data: unknown): Message | null {
  if (!data || typeof data !== 'object') return null;
  const obj = data as Record<string, unknown>;

  if (
    typeof obj.id !== 'string' ||
    typeof obj.conversationId !== 'string' ||
    (obj.role !== 'user' && obj.role !== 'assistant' && obj.role !== 'system') ||
    !Array.isArray(obj.parts) ||
    typeof obj.createdAt !== 'string' ||
    (obj.status !== 'pending' && obj.status !== 'streaming' && obj.status !== 'sent' && obj.status !== 'error')
  ) {
    return null;
  }

  const parts: UIPart[] = [];
  for (const p of obj.parts) {
    const parsedPart = parseUIPart(p);
    if (parsedPart) {
      parts.push(parsedPart);
    }
  }

  let attachments: Attachment[] | undefined;
  if (Array.isArray(obj.attachments)) {
    attachments = [];
    for (const att of obj.attachments) {
      const parsedAtt = parseAttachment(att);
      if (parsedAtt) attachments.push(parsedAtt);
    }
  }

  return {
    id: obj.id,
    conversationId: obj.conversationId,
    role: obj.role,
    parts,
    attachments,
    createdAt: obj.createdAt,
    status: obj.status,
    idempotencyKey: typeof obj.idempotencyKey === 'string' ? obj.idempotencyKey : undefined,
  };
}

export function parseStreamEvent(data: unknown): StreamEvent | null {
  if (!data || typeof data !== 'object') return null;
  const obj = data as Record<string, unknown>;

  if (typeof obj.event !== 'string' || typeof obj.conversationId !== 'string') return null;

  if (obj.event === 'delta' && typeof obj.messageId === 'string') {
    return {
      event: 'delta',
      conversationId: obj.conversationId,
      messageId: obj.messageId,
      deltaText: typeof obj.deltaText === 'string' ? obj.deltaText : undefined,
      part: obj.part ? parseUIPart(obj.part) ?? undefined : undefined,
    };
  }

  if (obj.event === 'widget' && typeof obj.messageId === 'string' && obj.widget) {
    const parsedWidget = parseUIPart(obj.widget);
    if (parsedWidget && parsedWidget.type === 'widget') {
      return {
        event: 'widget',
        conversationId: obj.conversationId,
        messageId: obj.messageId,
        widget: parsedWidget,
      };
    }
  }

  if (
    (obj.type === 'ui-part' || obj.event === 'ui-part') &&
    (typeof obj.conversationId === 'string' || typeof obj.sessionId === 'string')
  ) {
    const rawWidget =
      (obj.data && typeof obj.data === 'object' && (obj.data as any).widget) ||
      obj.widget ||
      obj.data;
    const parsedWidget = parseUIPart(rawWidget);
    if (parsedWidget && parsedWidget.type === 'widget') {
      return {
        event: 'widget',
        conversationId: (obj.conversationId || obj.sessionId) as string,
        messageId: (obj.messageId || obj.turnId || `msg_${Date.now()}`) as string,
        widget: parsedWidget,
      };
    }
  }

  if (obj.event === 'done' && typeof obj.messageId === 'string') {
    return {
      event: 'done',
      conversationId: obj.conversationId,
      messageId: obj.messageId,
      finalMessage: obj.finalMessage ? parseMessage(obj.finalMessage) ?? undefined : undefined,
    };
  }

  if (obj.event === 'error' && obj.error && typeof obj.error === 'object') {
    const errObj = obj.error as Record<string, unknown>;
    if (
      typeof errObj.code === 'string' &&
      typeof errObj.message === 'string' &&
      typeof errObj.safeMessage === 'string'
    ) {
      return {
        event: 'error',
        conversationId: obj.conversationId,
        messageId: typeof obj.messageId === 'string' ? obj.messageId : undefined,
        error: {
          code: errObj.code,
          message: errObj.message,
          safeMessage: errObj.safeMessage,
        },
      };
    }
  }

  if (obj.event === 'cancellation' && typeof obj.reason === 'string') {
    return {
      event: 'cancellation',
      conversationId: obj.conversationId,
      messageId: typeof obj.messageId === 'string' ? obj.messageId : undefined,
      reason: obj.reason,
    };
  }

  return null;
}

export function parseConversationPagination(data: unknown): ConversationPagination | null {
  if (!data || typeof data !== 'object') return null;
  const obj = data as Record<string, unknown>;

  if (!Array.isArray(obj.conversations) || typeof obj.hasMore !== 'boolean') return null;

  const conversations: Conversation[] = [];
  for (const item of obj.conversations) {
    const parsed = parseConversation(item);
    if (parsed) conversations.push(parsed);
  }

  return {
    conversations,
    hasMore: obj.hasMore,
    cursor: typeof obj.cursor === 'string' ? obj.cursor : undefined,
  };
}
