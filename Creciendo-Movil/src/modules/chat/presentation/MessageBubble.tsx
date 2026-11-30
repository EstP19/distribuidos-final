import React from 'react';
import { StyleSheet } from 'react-native';
import { Message } from '../chat-contracts';
import { Card, CardContent, Text, View } from '../../../ui';

export interface MessageBubbleProps {
  message: Message;
  onRetry?: (messageId: string) => void;
  renderWidget?: (widgetPart: any) => React.ReactNode;
}

export const MessageBubble: React.FC<MessageBubbleProps> = ({
  message,
  renderWidget,
}) => {
  const isUser = message.role === 'user';

  return (
    <View
      testID={`message-bubble-${message.id}`}
      style={[
        styles.container,
        isUser ? styles.userContainer : styles.assistantContainer,
      ]}
      accessibilityRole="text"
      accessibilityLabel={`Mensaje de ${isUser ? 'guardián' : 'asistente'}`}
    >
      <Card style={[styles.bubbleCard, isUser ? styles.userCard : styles.assistantCard]}>
        <CardContent style={styles.cardContent}>
          {message.attachments && message.attachments.length > 0 ? (
            <View style={styles.attachmentsContainer}>
              {message.attachments.map((att) => (
                <View key={att.id} style={styles.attachmentBadge}>
                  <Text variant="caption" style={isUser ? styles.userAttachmentText : styles.assistantAttachmentText}>
                    📷 {att.name}
                  </Text>
                </View>
              ))}
            </View>
          ) : null}

          {message.parts.map((part, idx) => {
            if (part.type === 'text') {
              return (
                <Text
                  key={idx}
                  variant="bodyMedium"
                  style={isUser ? styles.userText : styles.assistantText}
                >
                  {part.text}
                </Text>
              );
            }
            if (part.type === 'widget') {
              return renderWidget ? (
                <React.Fragment key={idx}>{renderWidget(part)}</React.Fragment>
              ) : (
                <View key={idx} style={styles.widgetFallback}>
                  <Text variant="caption" colorRole="muted">
                    🧩 Widget: {part.name}
                  </Text>
                </View>
              );
            }
            return null;
          })}

          <View style={styles.metaRow}>
            <Text
              variant="caption"
              style={isUser ? styles.userMetaText : styles.assistantMetaText}
            >
              {new Date(message.createdAt).toLocaleTimeString([], {
                hour: '2-digit',
                minute: '2-digit',
              })}
            </Text>
            {isUser && message.status === 'pending' ? (
              <Text variant="caption" style={styles.userMetaText}>
                ⏳
              </Text>
            ) : isUser && message.status === 'error' ? (
              <Text variant="caption" style={styles.errorMetaText}>
                ⚠️ Error
              </Text>
            ) : null}
          </View>
        </CardContent>
      </Card>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    marginVertical: 4,
  },
  userContainer: {
    justifyContent: 'flex-end',
  },
  assistantContainer: {
    justifyContent: 'flex-start',
  },
  bubbleCard: {
    maxWidth: '85%',
    borderRadius: 16,
  },
  userCard: {
    backgroundColor: '#0284C7',
    borderBottomRightRadius: 2,
  },
  assistantCard: {
    backgroundColor: '#FFFFFF',
    borderColor: '#E2E8F0',
    borderBottomLeftRadius: 2,
  },
  cardContent: {
    padding: 10,
    gap: 6,
  },
  userText: {
    color: '#FFFFFF',
  },
  assistantText: {
    color: '#0F172A',
  },
  attachmentsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 4,
  },
  attachmentBadge: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
  },
  userAttachmentText: {
    color: '#FFFFFF',
    fontSize: 11,
  },
  assistantAttachmentText: {
    color: '#475569',
    fontSize: 11,
  },
  widgetFallback: {
    padding: 6,
    backgroundColor: '#F1F5F9',
    borderRadius: 6,
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
    gap: 4,
    marginTop: 2,
  },
  userMetaText: {
    color: 'rgba(255, 255, 255, 0.8)',
    fontSize: 10,
  },
  assistantMetaText: {
    color: '#94A3B8',
    fontSize: 10,
  },
  errorMetaText: {
    color: '#FECACA',
    fontSize: 10,
  },
});
