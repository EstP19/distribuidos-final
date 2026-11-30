import React from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ConversationActionsSheetScreen } from '../../../../screens/chat/ConversationActionsSheetScreen';

export default function ConversationActionsRoute() {
  const router = useRouter();
  const { sessionId, title, isPinned, isArchived } = useLocalSearchParams<{
    sessionId: string;
    title?: string;
    isPinned?: string;
    isArchived?: string;
  }>();

  return (
    <ConversationActionsSheetScreen
      conversationTitle={title || 'Consulta'}
      isPinned={isPinned === 'true'}
      isArchived={isArchived === 'true'}
      onClose={() => router.back()}
      onRename={() => router.push(`/(app)/chat/${sessionId}/rename` as any)}
      onTogglePin={() => {
        // Toggle pin action
        router.back();
      }}
      onToggleArchive={() => {
        // Toggle archive action
        router.back();
      }}
      onDelete={() => router.push(`/(app)/chat/${sessionId}/delete` as any)}
    />
  );
}
