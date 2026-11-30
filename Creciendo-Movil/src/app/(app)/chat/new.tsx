import React from 'react';
import { useRouter } from 'expo-router';
import { ConversationEmptyStateScreen } from '../../../screens/chat/ConversationEmptyStateScreen';

export default function NewConversationRoute() {
  const router = useRouter();

  const handleStartMessage = (_msg: string) => {
    const sessionId = `sess_${Date.now()}`;
    router.replace(`/(app)/chat/${sessionId}` as any);
  };

  return <ConversationEmptyStateScreen onSubmitFirstMessage={handleStartMessage} />;
}

