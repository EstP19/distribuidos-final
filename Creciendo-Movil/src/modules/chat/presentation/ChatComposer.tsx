import React, { useState } from 'react';
import { Pressable, StyleSheet } from 'react-native';
import { Attachment } from '../chat-contracts';
import { Button, Input, Text, View } from '../../../ui';

export interface ChatComposerProps {
  childName?: string;
  isStreaming?: boolean;
  onSend?: (text: string, attachments: Attachment[]) => void;
  onAttachImage?: () => void;
  onCancelStream?: () => void;
}

export const ChatComposer: React.FC<ChatComposerProps> = ({
  childName = 'el niño(a)',
  isStreaming = false,
  onSend,
  onAttachImage,
  onCancelStream,
}) => {
  const [text, setText] = useState('');
  const [attachments] = useState<Attachment[]>([]);

  const handleSend = () => {
    if (!text.trim()) return;
    onSend?.(text.trim(), attachments);
    setText('');
  };

  return (
    <View testID="chat-composer-container" style={styles.container}>
      <View style={styles.headerIndicator}>
        <Text variant="caption" colorRole="muted">
          💬 Consulta para {childName}
        </Text>
      </View>

      <View style={styles.row}>
        {onAttachImage ? (
          <Pressable
            onPress={onAttachImage}
            style={styles.attachButton}
            accessibilityRole="button"
            accessibilityLabel="Adjuntar imagen"
          >
            <Text variant="bodyLarge">📷</Text>
          </Pressable>
        ) : null}

        <Input
          testID="chat-composer-input"
          placeholder={`Consulta sobre ${childName}...`}
          value={text}
          onChangeText={setText}
          multiline
          maxLength={1000}
          style={styles.input}
        />

        {isStreaming && onCancelStream ? (
          <Button
            variant="destructive"
            size="default"
            onPress={onCancelStream}
            accessibilityLabel="Detener respuesta"
          >
            Detener
          </Button>
        ) : (
          <Button
            testID="chat-composer-send-button"
            variant="default"
            size="default"
            onPress={handleSend}
            disabled={!text.trim() || isStreaming}
            accessibilityLabel="Enviar mensaje"
          >
            Enviar
          </Button>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
    padding: 12,
    gap: 6,
  },
  headerIndicator: {
    paddingHorizontal: 4,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  attachButton: {
    padding: 8,
    backgroundColor: '#F1F5F9',
    borderRadius: 8,
  },
  input: {
    flex: 1,
    maxHeight: 100,
  },
});
