import { Message } from './chat-contracts';

export function reconcileMessages(localMessages: Message[], fetchedMessages: Message[]): Message[] {
  if (!fetchedMessages || fetchedMessages.length === 0) {
    return localMessages;
  }

  const mergedMap = new Map<string, Message>();

  // Add all fetched authoritative messages
  for (const msg of fetchedMessages) {
    mergedMap.set(msg.id, msg);
  }

  // Preserve local unsent/pending messages that aren't yet in backend
  for (const msg of localMessages) {
    if (msg.status === 'pending' || msg.status === 'error') {
      // Check if a persisted assistant response already arrived
      const hasAuthoritativeAssistant = fetchedMessages.some(
        (f) => f.role === 'assistant' && f.createdAt >= msg.createdAt
      );

      if (!hasAuthoritativeAssistant && !mergedMap.has(msg.id)) {
        mergedMap.set(msg.id, msg);
      }
    }
  }

  // Sort chronologically
  return Array.from(mergedMap.values()).sort(
    (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
  );
}
