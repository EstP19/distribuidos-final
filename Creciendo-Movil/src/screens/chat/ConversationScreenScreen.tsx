import { DialogAwareModal } from '@/ui/app-dialog';
import { AppAlert } from '@/ui/app-dialog-store';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  View as RNView,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useFocusEffect } from 'expo-router';
import { Feather, Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import * as DocumentPicker from 'expo-document-picker';
import { Attachment, Conversation, Message, WidgetPart } from '../../modules/chat/chat-contracts';
import { AIChatConsentGateModal, AIPolicyModal, Button, Card, CardContent, Input, Text, View, useCreciendoTheme } from '../../ui';
import { WidgetRegistryWidget } from '../../modules/chat/widgets/WidgetRegistry';
import { TypingWaveIndicator } from '../../modules/chat/presentation/TypingWaveIndicator';
import { FastTicketItem, getSystemFastTickets } from '../../modules/chat/fast-tickets-service';
import { AIConsentService } from '../../services/ai-consent-service';

export interface ChatAttachmentPayload {
  name: string;
  fileType: string;
  uri: string;
  sizeBytes?: number;
}

export interface ConversationScreenScreenProps {
  conversation?: Conversation | null;
  conversations?: Conversation[];
  messages?: Message[];
  childName?: string;
  isStreaming?: boolean;
  streamingText?: string;
  streamingWidgets?: WidgetPart[];
  error?: string | null;
  isAgentActive?: boolean;
  aiConsentAccepted?: boolean;
  onSendMessage?: (text: string, attachment?: ChatAttachmentPayload) => void;
  onOpenActions?: () => void;
  onBack?: () => void;
  onSelectConversation?: (id: string) => void;
  onDeleteConversation?: (id: string) => void;
  onNewConversation?: () => void;
  onAcceptAIConsent?: () => void;
  onDeclineAIConsent?: () => void;
}

function useSafeInsets() {
  try {
    return useSafeAreaInsets();
  } catch {
    return { top: 0, bottom: 0, left: 0, right: 0 };
  }
}

export const ConversationScreenScreen: React.FC<ConversationScreenScreenProps> = ({
  conversation,
  conversations = [],
  messages = [],
  childName = 'el niño(a)',
  isStreaming = false,
  streamingText = '',
  streamingWidgets = [],
  error,
  isAgentActive = true,
  aiConsentAccepted,
  onSendMessage,
  onOpenActions,
  onBack,
  onSelectConversation,
  onDeleteConversation,
  onNewConversation,
  onAcceptAIConsent,
  onDeclineAIConsent,
}) => {
  const insets = useSafeInsets();
  const theme = useCreciendoTheme();
  const flatListRef = useRef<FlatList<Message>>(null);

  const [inputText, setInputText] = useState('');
  const [attachedFile, setAttachedFile] = useState<ChatAttachmentPayload | null>(null);
  const [showAttachmentMenu, setShowAttachmentMenu] = useState(false);
  const [showHistoryModal, setShowHistoryModal] = useState(false);
  const [showAIPolicyModal, setShowAIPolicyModal] = useState(false);
  const [showConsentGateModal, setShowConsentGateModal] = useState(false);

  // Cada vez que la pantalla recibe el foco, asegurar que si no está aceptado el consentimiento, se muestre el modal de bloqueo
  useFocusEffect(
    useCallback(() => {
      let isMounted = true;
      const verify = async () => {
        const accepted = await AIConsentService.hasAcceptedAIConsent(true);
        if (isMounted) {
          setShowConsentGateModal(!accepted);
        }
      };
      verify();
      return () => {
        isMounted = false;
      };
    }, [])
  );

  // Suscribirse a cambios en tiempo real del servicio (por ejemplo, cambios desde la pantalla de Perfil)
  useEffect(() => {
    let isMounted = true;

    const unsubscribe = AIConsentService.subscribe((accepted) => {
      if (isMounted && accepted) {
        setShowConsentGateModal(false);
      }
    });

    if (aiConsentAccepted === true) {
      setShowConsentGateModal(false);
    } else if (aiConsentAccepted === false) {
      // Solo levantar si no se está cerrando deliberadamente
    } else {
      const checkConsent = async () => {
        const accepted = await AIConsentService.hasAcceptedAIConsent();
        if (isMounted && !accepted) {
          setShowConsentGateModal(true);
        }
      };
      checkConsent();
    }

    return () => {
      isMounted = false;
      unsubscribe();
    };
  }, [aiConsentAccepted]);

  const handleAcceptConsent = async () => {
    await AIConsentService.saveAIConsent(true);
    setShowConsentGateModal(false);
    onAcceptAIConsent?.();
  };

  const handleDeclineConsent = () => {
    setShowConsentGateModal(false);
    if (onDeclineAIConsent) {
      onDeclineAIConsent();
    } else if (onBack) {
      onBack();
    }
  };

  // 5 Fast-tickets dinámicos alineados con los módulos del sistema
  const systemFastTickets = getSystemFastTickets(childName);

  // Auto-scroll hacia el último mensaje enviado o recibido
  useEffect(() => {
    if (messages.length > 0 || isStreaming) {
      const timer = setTimeout(() => {
        flatListRef.current?.scrollToEnd({ animated: true });
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [messages.length, isStreaming]);

  const handleSend = (textToSend?: string) => {
    if (aiConsentAccepted !== true || showConsentGateModal) {
      setShowConsentGateModal(true);
      return;
    }
    const text = textToSend !== undefined ? textToSend : inputText;
    if (!text.trim() && !attachedFile) return;

    if (attachedFile) {
      onSendMessage?.(text.trim(), attachedFile);
    } else {
      onSendMessage?.(text.trim());
    }

    if (textToSend === undefined) {
      setInputText('');
    }
    setAttachedFile(null);
  };

  // Acciones para adjuntar archivos
  const handleTakePhoto = async () => {
    setShowAttachmentMenu(false);
    try {
      const perm = await ImagePicker.requestCameraPermissionsAsync();
      if (!perm.granted) {
        AppAlert.alert('Permiso necesario', 'Se necesita acceso a la cámara para tomar fotografías clínicas.');
        return;
      }
      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ['images'],
        quality: 0.85,
        allowsEditing: false,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const asset = result.assets[0];
        setAttachedFile({
          name: asset.fileName || `foto_${Date.now()}.jpg`,
          fileType: asset.mimeType || 'image/jpeg',
          uri: asset.uri,
          sizeBytes: asset.fileSize,
        });
      }
    } catch (err: any) {
      AppAlert.alert('Error', 'No se pudo abrir la cámara: ' + (err?.message || 'Error desconocido'));
    }
  };

  const handlePickImage = async () => {
    setShowAttachmentMenu(false);
    try {
      const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!perm.granted) {
        AppAlert.alert('Permiso necesario', 'Se necesita acceso a la galería para seleccionar imágenes.');
        return;
      }
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        quality: 0.85,
        allowsEditing: false,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const asset = result.assets[0];
        setAttachedFile({
          name: asset.fileName || `imagen_${Date.now()}.jpg`,
          fileType: asset.mimeType || 'image/jpeg',
          uri: asset.uri,
          sizeBytes: asset.fileSize,
        });
      }
    } catch (err: any) {
      AppAlert.alert('Error', 'No se pudo seleccionar la imagen: ' + (err?.message || 'Error desconocido'));
    }
  };

  const handlePickDocument = async () => {
    setShowAttachmentMenu(false);
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ['application/pdf', 'image/*'],
        copyToCacheDirectory: true,
        multiple: false,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const doc = result.assets[0];
        setAttachedFile({
          name: doc.name,
          fileType: doc.mimeType || 'application/pdf',
          uri: doc.uri,
          sizeBytes: doc.size,
        });
      }
    } catch (err: any) {
      AppAlert.alert('Error', 'No se pudo adjuntar el documento: ' + (err?.message || 'Error desconocido'));
    }
  };

  const confirmDeleteConversation = (id: string, title: string) => {
    AppAlert.alert(
      'Eliminar consulta',
      `¿Deseas eliminar "${title}" del historial? Esta acción no se puede deshacer.`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: () => {
            onDeleteConversation?.(id);
          },
        },
      ]
    );
  };

  const renderMessageItem = ({ item }: { item: Message }) => {
    const isUser = item.role === 'user';
    const formattedTime = item.createdAt
      ? new Date(item.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      : '';

    const userBubbleBg = theme.actionPrimary;
    const userTextColor = theme.actionPrimaryText;

    return (
      <View
        style={[
          styles.messageBubbleContainer,
          isUser ? styles.userBubbleContainer : styles.assistantBubbleContainer,
        ]}
      >
        {!isUser && (
          <RNView style={[styles.assistantAvatar, { backgroundColor: theme.surfaceSubtle }]}>
            <MaterialCommunityIcons name="robot" size={16} color={theme.actionPrimary} />
          </RNView>
        )}

        <View style={styles.bubbleWrapper}>
          <Card
            style={[
              styles.bubbleCard,
              isUser
                ? [styles.userBubble, { backgroundColor: userBubbleBg, borderColor: userBubbleBg }]
                : [styles.assistantBubble, { backgroundColor: theme.surface, borderColor: theme.cardBorder }],
            ]}
          >
            <CardContent style={styles.bubbleContent}>
              {/* Si hay attachments en el mensaje */}
              {item.attachments && item.attachments.length > 0 ? (
                <RNView style={styles.messageAttachmentsList}>
                  {item.attachments.map((att, attIdx) => {
                    const isImg = att.fileType.startsWith('image/');
                    return (
                      <RNView
                        key={attIdx}
                        style={[
                          styles.attachedItemBadge,
                          {
                            backgroundColor: isUser ? 'rgba(255, 255, 255, 0.18)' : theme.surfaceSubtle,
                            borderColor: isUser ? 'rgba(255, 255, 255, 0.3)' : theme.cardBorder,
                          },
                        ]}
                      >
                        <MaterialCommunityIcons
                          name={isImg ? 'image' : 'file-document-outline'}
                          size={16}
                          color={isUser ? '#FFFFFF' : theme.actionPrimary}
                        />
                        <Text
                          variant="caption"
                          numberOfLines={1}
                          style={[
                            styles.attachedItemBadgeText,
                            { color: isUser ? '#FFFFFF' : theme.textPrimary },
                          ]}
                        >
                          {att.name}
                        </Text>
                      </RNView>
                    );
                  })}
                </RNView>
              ) : null}

              {item.parts.map((part, idx) => {
                if (part.type === 'text') {
                  return (
                    <Text
                      key={idx}
                      variant="bodyMedium"
                      style={
                        isUser
                          ? [styles.userText, { color: userTextColor }]
                          : [styles.assistantText, { color: theme.textPrimary }]
                      }
                    >
                      {part.text}
                    </Text>
                  );
                }
                if (part.type === 'widget') {
                  return (
                    <RNView key={idx} style={styles.widgetContainer}>
                      <WidgetRegistryWidget
                        name={part.name}
                        version={part.version}
                        payload={part.payload}
                      />
                    </RNView>
                  );
                }
                return null;
              })}
            </CardContent>
          </Card>
          {formattedTime ? (
            <RNView style={[styles.timestampRow, isUser ? styles.userTimestamp : styles.assistantTimestamp]}>
              <Text variant="caption" style={[styles.timestampText, { color: theme.textMuted }]}>
                {formattedTime}
              </Text>
              {isUser && <Feather name="check" size={12} color={theme.actionPrimary} />}
            </RNView>
          ) : null}
        </View>
      </View>
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]} testID="conversation-screen">
      {/* Header */}
      <View
        style={[
          styles.header,
          {
            backgroundColor: theme.surface,
            borderBottomColor: theme.cardBorder,
            paddingTop: Math.max(insets.top, 12),
          },
        ]}
      >
        {onBack ? (
          <Pressable
            onPress={onBack}
            accessibilityRole="button"
            accessibilityLabel="Volver"
            style={({ pressed }) => [styles.headerBackBtn, pressed && styles.pressed]}
          >
            <Ionicons name="chevron-back" size={24} color={theme.textPrimary} />
          </Pressable>
        ) : null}

        <View style={styles.headerTitleArea}>
          <View style={[styles.headerAvatarBadge, { backgroundColor: theme.surfaceSubtle, borderColor: theme.cardBorder }]}>
            <MaterialCommunityIcons name="doctor" size={22} color={theme.actionPrimary} />
            <RNView style={[styles.headerOnlineDot, { borderColor: theme.surface }]} />
          </View>
          <View style={styles.headerTitleTextGroup}>
            <Text variant="titleMedium" numberOfLines={1} style={[styles.headerTitleText, { color: theme.textPrimary }]}>
              {conversation?.title ?? 'Orientación Pediátrica AI'}
            </Text>
            <View style={styles.onlineStatusRow}>
              <Text variant="caption" style={[styles.subText, { color: theme.textMuted }]}>
                En línea • Para {childName}
              </Text>
            </View>
          </View>
        </View>

        {/* Acciones de cabecera: Historial, Nueva Consulta y Menú */}
        <View style={styles.headerActionsGroup}>
          <Pressable
            onPress={() => setShowHistoryModal(true)}
            accessibilityRole="button"
            accessibilityLabel="Historial de consultas"
            style={({ pressed }) => [
              styles.headerActionBtn,
              { backgroundColor: theme.surfaceSubtle },
              pressed && styles.pressed,
            ]}
          >
            <Feather name="clock" size={18} color={theme.textPrimary} />
          </Pressable>

          {onNewConversation ? (
            <Pressable
              onPress={onNewConversation}
              accessibilityRole="button"
              accessibilityLabel="Nueva consulta"
              style={({ pressed }) => [
                styles.headerActionBtn,
                { backgroundColor: theme.surfaceSubtle },
                pressed && styles.pressed,
              ]}
            >
              <Feather name="plus" size={18} color={theme.actionPrimary} />
            </Pressable>
          ) : null}

          {onOpenActions ? (
            <Pressable
              onPress={onOpenActions}
              accessibilityRole="button"
              accessibilityLabel="Opciones"
              style={({ pressed }) => [
                styles.headerActionBtn,
                { backgroundColor: theme.surfaceSubtle },
                pressed && styles.pressed,
              ]}
            >
              <Feather name="more-vertical" size={18} color={theme.textPrimary} />
            </Pressable>
          ) : null}
        </View>
      </View>

      <KeyboardAvoidingView
        style={styles.keyboardContainer}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 0}
      >
        {/* Disclaimer clínico y educativo de IA */}
        <Pressable
          onPress={() => setShowAIPolicyModal(true)}
          accessibilityRole="button"
          accessibilityLabel="Aviso de uso de IA educativa y políticas"
        >
          <Card style={[styles.disclaimerCard, { backgroundColor: theme.attentionBackground, borderColor: theme.attention }]}>
            <CardContent style={styles.disclaimerContent}>
              <RNView style={styles.disclaimerRow}>
                <Feather name="info" size={14} color={theme.attention} />
                <Text variant="caption" style={[styles.disclaimerText, { color: theme.attention, flex: 1 }]}>
                  Creciendo no emite diagnósticos médicos ni prescripciones. Uso de IA para fines formativos.{' '}
                  <Text style={{ fontWeight: '700', textDecorationLine: 'underline', color: theme.attention }}>
                    Ver políticas
                  </Text>
                </Text>
              </RNView>
            </CardContent>
          </Card>
        </Pressable>

        {/* Messages List con Auto-Scroll */}
        <FlatList
          ref={flatListRef}
          data={messages}
          keyExtractor={(item) => item.id}
          renderItem={renderMessageItem}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          onContentSizeChange={() => {
            flatListRef.current?.scrollToEnd({ animated: true });
          }}
          onLayout={() => {
            flatListRef.current?.scrollToEnd({ animated: false });
          }}
          ListFooterComponent={
            isStreaming ? (
              <RNView style={styles.streamingContainer}>
                {streamingWidgets && streamingWidgets.length > 0 ? (
                  <RNView style={styles.streamingWidgetsList}>
                    {streamingWidgets.map((w, idx) => (
                      <WidgetRegistryWidget
                        key={w.widgetId || idx}
                        name={w.name}
                        version={w.version}
                        payload={w.payload}
                      />
                    ))}
                  </RNView>
                ) : null}
                {/* Burbuja tipo Messenger con 3 puntos en gusano */}
                <RNView style={styles.typingWaveRow}>
                  <RNView style={[styles.assistantAvatar, { backgroundColor: theme.surfaceSubtle, marginBottom: 0 }]}>
                    <MaterialCommunityIcons name="robot" size={16} color={theme.actionPrimary} />
                  </RNView>
                  <TypingWaveIndicator />
                </RNView>
              </RNView>
            ) : error ? (
              <View style={styles.errorBanner}>
                <Feather name="alert-triangle" size={14} color="#DC2626" />
                <Text variant="caption" style={styles.errorText}>
                  {error}
                </Text>
              </View>
            ) : undefined
          }
        />

        {/* 5 Fast-Tickets dinámicos del sistema (solo si el agente está habilitado) */}
        {isAgentActive && (
          <RNView style={[styles.quickSuggestionsContainer, { backgroundColor: theme.background }]}>
            <FlatList
              horizontal
              showsHorizontalScrollIndicator={false}
              data={systemFastTickets}
              keyExtractor={(item: FastTicketItem) => item.id}
              contentContainerStyle={styles.quickSuggestionsContent}
              renderItem={({ item }: { item: FastTicketItem }) => (
                <Pressable
                  onPress={() => {
                    if (aiConsentAccepted !== true || showConsentGateModal) {
                      setShowConsentGateModal(true);
                      return;
                    }
                    handleSend(item.text);
                  }}
                  style={({ pressed }) => [
                    styles.quickSuggestionPill,
                    { backgroundColor: theme.surface, borderColor: theme.cardBorder },
                    pressed && styles.pressed,
                  ]}
                >
                  <MaterialCommunityIcons name={item.icon as any} size={15} color={theme.actionPrimary} />
                  <Text style={[styles.quickSuggestionText, { color: theme.textPrimary }]}>
                    {item.shortLabel}
                  </Text>
                </Pressable>
              )}
            />
          </RNView>
        )}

        {/* Barra de previsualización de archivo adjunto si fue seleccionado */}
        {attachedFile && (
          <View style={[styles.attachmentPreviewBar, { backgroundColor: theme.surface, borderTopColor: theme.cardBorder }]}>
            <View style={[styles.attachmentPreviewBadge, { backgroundColor: theme.surfaceSubtle }]}>
              <MaterialCommunityIcons
                name={attachedFile.fileType.startsWith('image/') ? 'image' : 'file-document'}
                size={18}
                color={theme.actionPrimary}
              />
              <Text variant="caption" numberOfLines={1} style={[styles.attachmentPreviewText, { color: theme.textPrimary }]}>
                {attachedFile.name}
              </Text>
              <Pressable
                onPress={() => setAttachedFile(null)}
                style={({ pressed }) => [styles.attachmentRemoveBtn, pressed && styles.pressed]}
                accessibilityLabel="Eliminar archivo adjunto"
              >
                <Feather name="x" size={14} color={theme.textMuted} />
              </Pressable>
            </View>
          </View>
        )}

        {/* Message Composer Bar */}
        <View style={[styles.composerRow, { backgroundColor: theme.surface, borderTopColor: theme.cardBorder, paddingBottom: Math.max(insets.bottom, 12) }]}>
          <Pressable
            onPress={() => {
              if (aiConsentAccepted !== true) {
                setShowConsentGateModal(true);
                return;
              }
              setShowAttachmentMenu(true);
            }}
            accessibilityLabel="Adjuntar archivo o tomar foto"
            style={({ pressed }) => [
              styles.composerIconBtn,
              { backgroundColor: attachedFile ? theme.actionPrimary : theme.surfaceSubtle },
              pressed && styles.pressed,
            ]}
          >
            <Feather
              name="paperclip"
              size={19}
              color={attachedFile ? '#FFFFFF' : theme.textMuted}
            />
          </Pressable>

          <Pressable
            style={styles.inputContainer}
            onPress={() => {
              if (aiConsentAccepted !== true) {
                setShowConsentGateModal(true);
              }
            }}
          >
            <Input
              testID="chat-composer-input"
              placeholder={aiConsentAccepted === true ? "Escribe un mensaje clínico..." : "Acepta los términos para chatear..."}
              placeholderTextColor={theme.textMuted}
              value={inputText}
              onChangeText={setInputText}
              editable={aiConsentAccepted === true}
              style={[
                styles.composerInput,
                {
                  backgroundColor: theme.inputBackground,
                  borderColor: theme.border,
                  color: theme.textPrimary,
                  opacity: aiConsentAccepted === true ? 1 : 0.6,
                },
              ]}
              multiline={false}
            />
          </Pressable>

          <Pressable
            testID="chat-composer-send-button"
            onPress={() => handleSend()}
            disabled={aiConsentAccepted !== true || (!inputText.trim() && !attachedFile) || isStreaming}
            accessibilityLabel="Enviar mensaje"
            style={({ pressed }) => [
              styles.sendCircleBtn,
              { backgroundColor: theme.actionPrimary },
              (aiConsentAccepted !== true || (!inputText.trim() && !attachedFile) || isStreaming) && styles.sendBtnDisabled,
              pressed && styles.pressed,
            ]}
          >
            <Feather name="send" size={18} color={theme.actionPrimaryText} />
          </Pressable>
        </View>
      </KeyboardAvoidingView>

      {/* Modal de Opciones para Adjuntar Archivos */}
      <DialogAwareModal
        visible={showAttachmentMenu}
        transparent
        animationType="fade"
        onRequestClose={() => setShowAttachmentMenu(false)}
      >
        <Pressable style={styles.modalOverlay} onPress={() => setShowAttachmentMenu(false)}>
          <View style={[styles.attachmentMenuSheet, { backgroundColor: theme.surface }]}>
            <Text variant="titleMedium" style={[styles.attachmentSheetTitle, { color: theme.textPrimary }]}>
              Adjuntar al expediente
            </Text>
            <Text variant="caption" style={[styles.attachmentSheetSub, { color: theme.textMuted }]}>
              Creciendo IA analizará la información de acuerdo al sistema de {childName}
            </Text>

            <View style={styles.attachmentOptionsList}>
              <Pressable
                onPress={handleTakePhoto}
                style={({ pressed }) => [styles.attachmentOptionRow, pressed && { backgroundColor: theme.surfaceSubtle }]}
              >
                <View style={[styles.attachmentOptionIconCircle, { backgroundColor: '#E0F2FE' }]}>
                  <Feather name="camera" size={20} color="#0284C7" />
                </View>
                <View style={styles.attachmentOptionTextCol}>
                  <Text variant="bodyLarge" style={[styles.attachmentOptionLabel, { color: theme.textPrimary }]}>
                    Tomar foto
                  </Text>
                  <Text variant="caption" style={{ color: theme.textMuted }}>
                    Captura carné, control o fórmula médica con la cámara
                  </Text>
                </View>
              </Pressable>

              <Pressable
                onPress={handlePickImage}
                style={({ pressed }) => [styles.attachmentOptionRow, pressed && { backgroundColor: theme.surfaceSubtle }]}
              >
                <View style={[styles.attachmentOptionIconCircle, { backgroundColor: '#FEF3C7' }]}>
                  <Feather name="image" size={20} color="#D97706" />
                </View>
                <View style={styles.attachmentOptionTextCol}>
                  <Text variant="bodyLarge" style={[styles.attachmentOptionLabel, { color: theme.textPrimary }]}>
                    Galería de fotos
                  </Text>
                  <Text variant="caption" style={{ color: theme.textMuted }}>
                    Selecciona una imagen guardada en tu dispositivo
                  </Text>
                </View>
              </Pressable>

              <Pressable
                onPress={handlePickDocument}
                style={({ pressed }) => [styles.attachmentOptionRow, pressed && { backgroundColor: theme.surfaceSubtle }]}
              >
                <View style={[styles.attachmentOptionIconCircle, { backgroundColor: '#ECFDF5' }]}>
                  <Feather name="file-text" size={20} color="#059669" />
                </View>
                <View style={styles.attachmentOptionTextCol}>
                  <Text variant="bodyLarge" style={[styles.attachmentOptionLabel, { color: theme.textPrimary }]}>
                    Adjuntar documento (PDF)
                  </Text>
                  <Text variant="caption" style={{ color: theme.textMuted }}>
                    Reporte pediátrico o examen en formato digital
                  </Text>
                </View>
              </Pressable>
            </View>

            <Button
              variant="outline"
              size="default"
              onPress={() => setShowAttachmentMenu(false)}
              style={styles.attachmentCancelBtn}
            >
              Cancelar
            </Button>
          </View>
        </Pressable>
      </DialogAwareModal>

      {/* Modal de Historial de Conversaciones por Niño */}
      <DialogAwareModal
        visible={showHistoryModal}
        animationType="slide"
        onRequestClose={() => setShowHistoryModal(false)}
      >
        <View style={[styles.historyModalContainer, { backgroundColor: theme.background, paddingTop: Math.max(insets.top, 16) }]}>
          <View style={[styles.historyHeader, { borderBottomColor: theme.cardBorder }]}>
            <View>
              <Text variant="titleLarge" style={{ color: theme.textPrimary, fontWeight: '700' }}>
                Historial de Consultas
              </Text>
              <Text variant="caption" style={{ color: theme.textMuted }}>
                Expediente de {childName}
              </Text>
            </View>
            <Pressable
              onPress={() => setShowHistoryModal(false)}
              style={({ pressed }) => [styles.historyCloseBtn, pressed && styles.pressed]}
            >
              <Feather name="x" size={22} color={theme.textPrimary} />
            </Pressable>
          </View>

          {conversations.length === 0 ? (
            <View style={styles.historyEmptyContainer}>
              <MaterialCommunityIcons name="chat-outline" size={54} color={theme.textMuted} />
              <Text variant="titleMedium" style={{ color: theme.textPrimary, marginTop: 12 }}>
                No hay consultas previas
              </Text>
              <Text variant="bodyMedium" style={{ color: theme.textMuted, textAlign: 'center', marginTop: 4 }}>
                Las conversaciones sobre {childName} se guardarán aquí para que puedas retomarlas en cualquier momento.
              </Text>
            </View>
          ) : (
            <FlatList
              data={conversations}
              keyExtractor={(item) => item.id}
              contentContainerStyle={styles.historyListContent}
              renderItem={({ item }) => (
                <Card style={[styles.historyCard, { backgroundColor: theme.surface, borderColor: theme.cardBorder }]}>
                  <Pressable
                    onPress={() => {
                      setShowHistoryModal(false);
                      onSelectConversation?.(item.id);
                    }}
                    style={({ pressed }) => [styles.historyCardPressable, pressed && { backgroundColor: theme.surfaceSubtle }]}
                  >
                    <CardContent style={styles.historyCardContent}>
                      <View style={styles.historyCardRow}>
                        <View style={[styles.historyCardAvatar, { backgroundColor: theme.surfaceSubtle }]}>
                          <Feather name="message-circle" size={18} color={theme.actionPrimary} />
                        </View>
                        <View style={styles.historyCardTextCol}>
                          <View style={styles.historyCardTopRow}>
                            <Text variant="bodyLarge" numberOfLines={1} style={[styles.historyCardTitle, { color: theme.textPrimary }]}>
                              {item.title}
                            </Text>
                            <Text variant="caption" style={{ color: theme.textMuted }}>
                              {new Date(item.updatedAt).toLocaleDateString([], { month: 'short', day: 'numeric' })}
                            </Text>
                          </View>
                          <Text variant="bodyMedium" numberOfLines={2} style={{ color: theme.textMuted, marginTop: 2 }}>
                            {item.lastMessageSnippet || 'Consulta iniciada...'}
                          </Text>
                        </View>
                        <Pressable
                          onPress={() => confirmDeleteConversation(item.id, item.title)}
                          style={({ pressed }) => [styles.historyDeleteBtn, pressed && styles.pressed]}
                          accessibilityLabel="Eliminar conversación"
                        >
                          <Feather name="trash-2" size={16} color="#DC2626" />
                        </Pressable>
                      </View>
                    </CardContent>
                  </Pressable>
                </Card>
              )}
            />
          )}

          <View style={[styles.historyFooter, { paddingBottom: Math.max(insets.bottom, 16) }]}>
            <Button
              variant="default"
              size="default"
              onPress={() => {
                setShowHistoryModal(false);
                onNewConversation?.();
              }}
              style={styles.historyNewBtn}
            >
              + Nueva Consulta
            </Button>
          </View>
        </View>
      </DialogAwareModal>

      {/* Modal de Políticas y Uso de IA Educativa */}
      <AIPolicyModal
        visible={showAIPolicyModal}
        onClose={() => setShowAIPolicyModal(false)}
      />

      {/* Modal Obligatorio de Consentimiento de Agente IA (Chat Gate) */}
      <AIChatConsentGateModal
        visible={showConsentGateModal}
        onAccept={handleAcceptConsent}
        onDecline={handleDeclineConsent}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  keyboardContainer: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 16,
    paddingBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 4,
    elevation: 2,
  },
  headerBackBtn: {
    paddingRight: 8,
    paddingVertical: 4,
  },
  headerTitleArea: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 8,
    gap: 10,
  },
  headerAvatarBadge: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: '#F0F9FF',
    borderWidth: 1.5,
    borderColor: '#BAE6FD',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  headerOnlineDot: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#10B981',
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  headerTitleTextGroup: {
    flex: 1,
  },
  headerTitleText: {
    fontWeight: '800',
    color: '#0F172A',
    fontSize: 16,
    letterSpacing: -0.2,
  },
  onlineStatusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 2,
  },
  subText: {
    fontSize: 12,
    color: '#64748B',
  },
  headerActionsGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  headerActionBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#F8FAFC',
    justifyContent: 'center',
    alignItems: 'center',
  },
  pressed: {
    opacity: 0.7,
  },
  disclaimerCard: {
    backgroundColor: '#FEF3C7',
    borderColor: '#FDE68A',
    borderRadius: 0,
    borderWidth: 0,
    borderBottomWidth: 1,
  },
  disclaimerContent: {
    paddingVertical: 8,
    paddingHorizontal: 16,
  },
  disclaimerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  disclaimerText: {
    flex: 1,
    color: '#92400E',
    fontSize: 11,
    lineHeight: 16,
  },
  listContent: {
    paddingHorizontal: 16,
    paddingVertical: 16,
    gap: 14,
  },
  messageBubbleContainer: {
    marginVertical: 2,
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 8,
  },
  userBubbleContainer: {
    justifyContent: 'flex-end',
  },
  assistantBubbleContainer: {
    justifyContent: 'flex-start',
  },
  assistantAvatar: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#E0F2FE',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  bubbleWrapper: {
    maxWidth: '82%',
  },
  bubbleCard: {
    borderRadius: 20,
    borderWidth: 1,
  },
  userBubble: {
    backgroundColor: '#0284C7',
    borderColor: '#0284C7',
    borderBottomRightRadius: 4,
    shadowColor: '#0284C7',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 2,
  },
  assistantBubble: {
    backgroundColor: '#FFFFFF',
    borderColor: '#E2E8F0',
    borderBottomLeftRadius: 4,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 1,
  },
  bubbleContent: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    gap: 4,
  },
  messageAttachmentsList: {
    marginBottom: 8,
    gap: 6,
  },
  attachedItemBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
    borderWidth: 1,
  },
  attachedItemBadgeText: {
    fontWeight: '600',
    flex: 1,
  },
  userText: {
    color: '#FFFFFF',
    lineHeight: 21,
    fontSize: 15,
  },
  assistantText: {
    color: '#0F172A',
    lineHeight: 22,
    fontSize: 15,
  },
  timestampRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 3,
    marginHorizontal: 4,
  },
  timestampText: {
    fontSize: 11,
  },
  userTimestamp: {
    justifyContent: 'flex-end',
  },
  assistantTimestamp: {
    justifyContent: 'flex-start',
  },
  widgetContainer: {
    marginVertical: 4,
    width: '100%',
  },
  streamingContainer: {
    gap: 8,
    marginVertical: 4,
  },
  streamingWidgetsList: {
    gap: 6,
    width: '100%',
  },
  typingWaveRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    padding: 10,
    backgroundColor: '#FEF2F2',
    borderColor: '#FECACA',
    borderWidth: 1,
    borderRadius: 10,
  },
  errorText: {
    color: '#DC2626',
    fontWeight: '500',
  },
  quickSuggestionsContainer: {
    paddingVertical: 8,
    backgroundColor: '#F8FAFC',
  },
  quickSuggestionsContent: {
    paddingHorizontal: 16,
    gap: 8,
  },
  quickSuggestionPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  quickSuggestionText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#334155',
  },
  attachmentPreviewBar: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderTopWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  attachmentPreviewBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    maxWidth: '90%',
  },
  attachmentPreviewText: {
    fontWeight: '600',
    maxWidth: 220,
  },
  attachmentRemoveBtn: {
    padding: 2,
    marginLeft: 4,
  },
  composerRow: {
    paddingHorizontal: 14,
    paddingTop: 10,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  composerIconBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F8FAFC',
    justifyContent: 'center',
    alignItems: 'center',
  },
  inputContainer: {
    flex: 1,
  },
  composerInput: {
    backgroundColor: '#F8FAFC',
    borderRadius: 20,
    fontSize: 15,
  },
  sendCircleBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: '#0284C7',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#0284C7',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 3,
  },
  sendBtnDisabled: {
    backgroundColor: '#94A3B8',
    shadowOpacity: 0,
    elevation: 0,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.45)',
    justifyContent: 'flex-end',
  },
  attachmentMenuSheet: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 20,
    paddingTop: 24,
    paddingBottom: 32,
    gap: 16,
  },
  attachmentSheetTitle: {
    fontWeight: '800',
    fontSize: 18,
  },
  attachmentSheetSub: {
    fontSize: 13,
    marginTop: -8,
  },
  attachmentOptionsList: {
    gap: 10,
    marginVertical: 6,
  },
  attachmentOptionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 14,
    gap: 14,
  },
  attachmentOptionIconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  attachmentOptionTextCol: {
    flex: 1,
    gap: 2,
  },
  attachmentOptionLabel: {
    fontWeight: '700',
  },
  attachmentCancelBtn: {
    marginTop: 8,
  },
  historyModalContainer: {
    flex: 1,
  },
  historyHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderBottomWidth: 1,
  },
  historyCloseBtn: {
    padding: 6,
  },
  historyEmptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
  },
  historyListContent: {
    padding: 16,
    gap: 10,
  },
  historyCard: {
    borderRadius: 16,
    borderWidth: 1,
    overflow: 'hidden',
  },
  historyCardPressable: {
    padding: 14,
  },
  historyCardContent: {
    padding: 0,
  },
  historyCardRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  historyCardAvatar: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
  },
  historyCardTextCol: {
    flex: 1,
  },
  historyCardTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  historyCardTitle: {
    fontWeight: '700',
    flex: 1,
    marginRight: 8,
  },
  historyDeleteBtn: {
    padding: 8,
  },
  historyFooter: {
    paddingHorizontal: 20,
    paddingTop: 10,
  },
  historyNewBtn: {
    width: '100%',
  },
});
