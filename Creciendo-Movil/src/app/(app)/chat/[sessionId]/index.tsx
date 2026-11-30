import React, { useCallback, useEffect, useState } from 'react';
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { ChatAttachmentPayload, ConversationScreenScreen } from '../../../../screens/chat/ConversationScreenScreen';
import { Conversation, Message, UIPart, WidgetPart } from '../../../../modules/chat/chat-contracts';
import { sendAgentChatMessage } from '../../../../modules/chat/chat-stream-adapter';
import { ChatHistoryStorage } from '../../../../modules/chat/chat-history-storage';
import { isAgentEnabled } from '../../../../modules/chat/fast-tickets-service';
import { AIConsentService } from '../../../../services/ai-consent-service';
import { getActiveChild } from '../../../../modules/platform/supabase-client';
import { useActiveChild } from '../../../../context/ActiveChildContext';

export default function ConversationDetailRoute() {
  const router = useRouter();
  const { sessionId } = useLocalSearchParams<{ sessionId: string }>();
  const { activeChild: contextChild } = useActiveChild();
  const platformChild = getActiveChild();
  const activeChild = contextChild || platformChild;
  const childName = contextChild?.firstName || platformChild?.name || 'tu hijo(a)';
  const childId = contextChild?.id || platformChild?.childId || 'child_active';

  const [activeSessionId, setActiveSessionId] = useState<string>(() => {
    if (sessionId && sessionId !== 'sess_default' && sessionId !== 'new') {
      return sessionId;
    }
    return `sess_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  });

  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [currentConversation, setCurrentConversation] = useState<Conversation | null>(null);
  const [aiConsentAccepted, setAiConsentAccepted] = useState<boolean | undefined>(undefined);

  // Verificar consentimiento de IA cada vez que la pantalla de detalle de chat recibe foco
  useFocusEffect(
    useCallback(() => {
      let isMounted = true;
      const verifyConsent = async () => {
        const accepted = await AIConsentService.hasAcceptedAIConsent(true);
        if (isMounted) {
          setAiConsentAccepted(accepted);
        }
      };
      verifyConsent();
      return () => {
        isMounted = false;
      };
    }, [])
  );

  const getWelcomeMessage = (sid: string, name: string): Message => ({
    id: `welcome-${sid}`,
    conversationId: sid,
    role: 'assistant',
    parts: [
      {
        type: 'text',
        text: `¡Hola! Soy Creciendo IA, tu asistente pediátrico clínico. Estoy aquí para orientarte sobre la salud, nutrición y crecimiento de ${name}. ¿En qué te puedo ayudar hoy?`,
      },
    ],
    createdAt: new Date().toISOString(),
    status: 'sent',
  });

  const [messages, setMessages] = useState<Message[]>([
    getWelcomeMessage(activeSessionId, childName),
  ]);

  const [isStreaming, setIsStreaming] = useState(false);
  const [streamingText, setStreamingText] = useState('');
  const [streamingWidgets, setStreamingWidgets] = useState<WidgetPart[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;
    const init = async () => {
      if (!childId) return;
      const history = await ChatHistoryStorage.getConversations(childId);
      if (!isMounted) return;
      setConversations(history);

      if (sessionId && sessionId !== 'new') {
        const found = history.find((c) => c.id === sessionId);
        if (found) {
          setCurrentConversation(found);
          const savedMsgs = await ChatHistoryStorage.getMessages(sessionId);
          if (savedMsgs.length > 0 && isMounted) {
            setMessages(savedMsgs);
          }
        }
      }
    };
    init();
    return () => {
      isMounted = false;
    };
  }, [childId, sessionId]);

  const handleNewConversation = () => {
    const newSessionId = `sess_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    setActiveSessionId(newSessionId);
    setCurrentConversation(null);
    setMessages([getWelcomeMessage(newSessionId, childName)]);
    setError(null);
  };

  const handleSelectConversation = async (sid: string) => {
    const selected = conversations.find((c) => c.id === sid);
    if (!selected) return;

    setActiveSessionId(sid);
    setCurrentConversation(selected);
    setError(null);

    const savedMsgs = await ChatHistoryStorage.getMessages(sid);
    if (savedMsgs.length > 0) {
      setMessages(savedMsgs);
    } else {
      setMessages([getWelcomeMessage(sid, childName)]);
    }
  };

  const handleDeleteConversation = async (sid: string) => {
    await ChatHistoryStorage.deleteConversation(childId, sid);
    const updated = await ChatHistoryStorage.getConversations(childId);
    setConversations(updated);

    if (activeSessionId === sid) {
      handleNewConversation();
    }
  };

  const handleSendMessage = async (text: string, attachment?: ChatAttachmentPayload) => {
    if ((!text.trim() && !attachment) || isStreaming) return;

    setError(null);
    const userMsgId = `usr-${Date.now()}`;
    const userMessage: Message = {
      id: userMsgId,
      conversationId: activeSessionId,
      role: 'user',
      parts: text.trim() ? [{ type: 'text', text: text.trim() }] : [],
      attachments: attachment
        ? [
            {
              id: `att-${Date.now()}`,
              name: attachment.name,
              fileType: attachment.fileType,
              uri: attachment.uri,
              sizeBytes: attachment.sizeBytes || 0,
            },
          ]
        : undefined,
      createdAt: new Date().toISOString(),
      status: 'sent',
    };

    const newMessagesList = [...messages, userMessage];
    setMessages(newMessagesList);

    const conversationTitle =
      currentConversation?.title ||
      (text.trim().length > 32 ? text.trim().slice(0, 32) + '...' : text.trim()) ||
      (attachment ? `Archivo: ${attachment.name}` : 'Consulta Pediátrica');

    const convObj: Conversation = {
      id: activeSessionId,
      title: conversationTitle,
      childId,
      careSpaceId: activeChild?.careSpaceId || 'care_space_default',
      guardianId: 'guardian_active',
      isPinned: currentConversation?.isPinned || false,
      isArchived: false,
      createdAt: currentConversation?.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      lastMessageSnippet: text.trim() || attachment?.name || 'Consulta enviada',
    };

    setCurrentConversation(convObj);
    await ChatHistoryStorage.saveConversation(childId, convObj, newMessagesList);

    setIsStreaming(true);
    setStreamingText('Analizando consulta con Creciendo IA...');
    setStreamingWidgets([]);

    try {
      const response = await sendAgentChatMessage({
        conversationId: activeSessionId,
        childName,
        childId,
        userText: text.trim(),
        attachment: attachment
          ? {
              name: attachment.name,
              fileType: attachment.fileType,
              uri: attachment.uri,
              sizeBytes: attachment.sizeBytes,
            }
          : undefined,
        onChunk: (chunk) => {
          setStreamingText(chunk);
        },
        onWidget: (widget) => {
          setStreamingWidgets((prev) => [...prev, widget]);
        },
      });

      const assistantParts: UIPart[] = [];
      if (response.widgets && response.widgets.length > 0) {
        assistantParts.push(...response.widgets);
      }
      if (response.text) {
        assistantParts.push({ type: 'text', text: response.text });
      }

      const assistantMsgId = `asst-${Date.now()}`;
      const assistantMessage: Message = {
        id: assistantMsgId,
        conversationId: activeSessionId,
        role: 'assistant',
        parts: assistantParts.length > 0 ? assistantParts : [{ type: 'text', text: response.text }],
        createdAt: new Date().toISOString(),
        status: 'sent',
      };

      const finalMessagesList = [...newMessagesList, assistantMessage];
      setMessages(finalMessagesList);

      await ChatHistoryStorage.saveConversation(childId, convObj, finalMessagesList);
      const updatedHistory = await ChatHistoryStorage.getConversations(childId);
      setConversations(updatedHistory);
    } catch (err: any) {
      setError(err?.message || 'No se pudo recibir la respuesta de Creciendo IA.');
    } finally {
      setIsStreaming(false);
      setStreamingText('');
      setStreamingWidgets([]);
    }
  };

  const agentAvailable = isAgentEnabled(childId);

  return (
    <ConversationScreenScreen
      conversation={currentConversation}
      conversations={conversations}
      messages={messages}
      childName={childName}
      isStreaming={isStreaming}
      streamingText={streamingText}
      streamingWidgets={streamingWidgets}
      error={error}
      isAgentActive={agentAvailable}
      aiConsentAccepted={aiConsentAccepted}
      onSendMessage={handleSendMessage}
      onBack={() => router.back()}
      onSelectConversation={handleSelectConversation}
      onDeleteConversation={handleDeleteConversation}
      onNewConversation={handleNewConversation}
      onOpenActions={() => router.push(`/(app)/chat/${activeSessionId}/actions` as any)}
      onAcceptAIConsent={() => setAiConsentAccepted(true)}
      onDeclineAIConsent={() => {
        void AIConsentService.saveAIConsent(false);
        if (router.canGoBack()) {
          router.back();
        } else {
          router.navigate('/(app)/(tabs)/' as any);
        }
      }}
    />
  );
}
