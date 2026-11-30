import React from 'react';
import { FlatList, StyleSheet } from 'react-native';
import { Message } from '../chat-contracts';
import { Card, CardContent, Text, View } from '../../../ui';

export interface MessageListProps {
  messages: Message[];
  isStreaming?: boolean;
  streamingText?: string;
  onScrollToTop?: () => void;
}

export const MessageList: React.FC<MessageListProps> = ({
  messages,
  isStreaming = false,
  streamingText = '',
}) => {
  const renderItem = ({ item }: { item: Message }) => {
    const isUser = item.role === 'user';
    return (
      <View
        style={[
          styles.messageRow,
          isUser ? styles.userRow : styles.assistantRow,
        ]}
        accessibilityRole="summary"
        accessibilityLabel={`Mensaje de ${isUser ? 'guardián' : 'asistente'}`}
      >
        <Card style={[styles.card, isUser ? styles.userCard : styles.assistantCard]}>
          <CardContent style={styles.cardContent}>
            {item.parts.map((part, idx) => {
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
                return (
                  <View key={idx} style={styles.widgetBox}>
                    <Text variant="caption" colorRole="muted">
                      🧩 Widget: {part.name}
                    </Text>
                  </View>
                );
              }
              return null;
            })}
          </CardContent>
        </Card>
      </View>
    );
  };

  return (
    <FlatList
      testID="chat-message-list"
      data={messages}
      keyExtractor={(item) => item.id}
      renderItem={renderItem}
      contentContainerStyle={styles.listContainer}
      accessibilityRole="list"
      accessibilityLabel="Lista de mensajes de la consulta"
      ListFooterComponent={
        isStreaming ? (
          <View style={styles.streamingFooter} accessibilityLiveRegion="polite">
            <Text variant="caption" colorRole="muted">
              {streamingText || 'Generando respuesta...'}
            </Text>
          </View>
        ) : undefined
      }
    />
  );
};

const styles = StyleSheet.create({
  listContainer: {
    padding: 16,
    gap: 12,
  },
  messageRow: {
    flexDirection: 'row',
    marginVertical: 4,
  },
  userRow: {
    justifyContent: 'flex-end',
  },
  assistantRow: {
    justifyContent: 'flex-start',
  },
  card: {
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
    gap: 4,
  },
  userText: {
    color: '#FFFFFF',
  },
  assistantText: {
    color: '#0F172A',
  },
  widgetBox: {
    padding: 6,
    backgroundColor: '#F1F5F9',
    borderRadius: 6,
    marginTop: 4,
  },
  streamingFooter: {
    padding: 12,
    alignItems: 'center',
  },
});
