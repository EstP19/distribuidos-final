import React, { useCallback, useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { ChatAttachmentPayload, ConversationScreenScreen } from '../../../screens/chat/ConversationScreenScreen';
import { Conversation, Message, UIPart, WidgetPart } from '../../../modules/chat/chat-contracts';
import { sendAgentChatMessage } from '../../../modules/chat/chat-stream-adapter';
import { ChatHistoryStorage } from '../../../modules/chat/chat-history-storage';
import { isAgentEnabled } from '../../../modules/chat/fast-tickets-service';
import { AIConsentService } from '../../../services/ai-consent-service';
import { useActiveChild } from '../../../context/ActiveChildContext';
import { useCreciendoTheme } from '../../../ui/semantic-theme';

export default function ChatTabRoute(): React.JSX.Element {
  const router = useRouter();
  const theme = useCreciendoTheme();
  const { activeChild } = useActiveChild();
  const childName = activeChild?.firstName || 'tu bebé';
  const childId = activeChild?.id || 'child_active';

  const [activeSessionId, setActiveSessionId] = useState<string>(
    () => `sess_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`
  );
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [currentConversation, setCurrentConversation] = useState<Conversation | null>(null);
  const [aiConsentAccepted, setAiConsentAccepted] = useState<boolean | undefined>(undefined);

  // Verificar consentimiento de IA cada vez que la pestaña de chat recibe foco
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

  const getWelcomeMessage = (sessionId: string, name: string): Message => ({
    id: `welcome-${sessionId}`,
    conversationId: sessionId,
    role: 'assistant',
    parts: [
      {
        type: 'text',
        text: `¡Hola! Soy Creciendo IA, tu asistente pediátrico clínico. Estoy aquí para orientarte sobre la salud, nutrición y crecimiento de ${name}. ¿En qué te puedo orientar hoy?`,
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

  // Cargar historial de conversaciones del niño seleccionado
  useEffect(() => {
    let isMounted = true;
    const loadHistory = async () => {
      if (!childId) return;
      const history = await ChatHistoryStorage.getConversations(childId);
      if (isMounted) {
        setConversations(history);
        // Si hay una conversación existente reciente y no hemos empezado nada, podemos cargarla o mantener la bienvenida
        if (history.length > 0 && !currentConversation) {
          // dejamos listo el listado en conversations
        }
      }
    };
    loadHistory();
    return () => {
      isMounted = false;
    };
  }, [childId]);

  // Iniciar nueva conversación
  const handleNewConversation = () => {
    const newSessionId = `sess_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    setActiveSessionId(newSessionId);
    setCurrentConversation(null);
    setMessages([getWelcomeMessage(newSessionId, childName)]);
    setError(null);
  };

  // Seleccionar una conversación previa del historial
  const handleSelectConversation = async (sessionId: string) => {
    const selected = conversations.find((c) => c.id === sessionId);
    if (!selected) return;

    setActiveSessionId(sessionId);
    setCurrentConversation(selected);
    setError(null);

    const savedMsgs = await ChatHistoryStorage.getMessages(sessionId);
    if (savedMsgs.length > 0) {
      setMessages(savedMsgs);
    } else {
      setMessages([getWelcomeMessage(sessionId, childName)]);
    }
  };

  // Eliminar una conversación del historial
  const handleDeleteConversation = async (sessionId: string) => {
    await ChatHistoryStorage.deleteConversation(childId, sessionId);
    const updated = await ChatHistoryStorage.getConversations(childId);
    setConversations(updated);

    // Si se eliminó la conversación activa, crear una nueva limpia
    if (activeSessionId === sessionId) {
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

    // Actualizar o crear objeto Conversation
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
    setStreamingText('Analizando con Creciendo IA...');
    setStreamingWidgets([]);

    try {
      const response = await sendAgentChatMessage({
        conversationId: activeSessionId,
        childName,
        childId: activeChild?.id,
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

      // Guardar de nuevo con la respuesta del asistente en el historial
      await ChatHistoryStorage.saveConversation(childId, convObj, finalMessagesList);
      const updatedHistory = await ChatHistoryStorage.getConversations(childId);
      setConversations(updatedHistory);
    } catch (err: any) {
      setError(err?.message || 'No se pudo recibir respuesta de Creciendo IA.');
    } finally {
      setIsStreaming(false);
      setStreamingText('');
      setStreamingWidgets([]);
    }
  };

  const agentAvailable = isAgentEnabled(activeChild?.id);

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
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
        onSelectConversation={handleSelectConversation}
        onDeleteConversation={handleDeleteConversation}
        onNewConversation={handleNewConversation}
        onAcceptAIConsent={() => {
          setAiConsentAccepted(true);
        }}
        onDeclineAIConsent={() => {
          void AIConsentService.saveAIConsent(false);
          if (router.canGoBack()) {
            router.back();
          } else {
            router.navigate('/(app)/(tabs)/' as any);
          }
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
