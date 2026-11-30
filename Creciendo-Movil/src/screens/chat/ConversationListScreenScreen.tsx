import React, { useState } from 'react';
import { FlatList, Pressable, RefreshControl, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import { Conversation } from '../../modules/chat/chat-contracts';
import { Button, Card, CardContent, Input, Text, View, useCreciendoTheme } from '../../ui';

export interface ConversationListScreenScreenProps {
  childName?: string;
  conversations?: Conversation[];
  isLoading?: boolean;
  isRefreshing?: boolean;
  onRefresh?: () => void;
  onSelectConversation?: (id: string) => void;
  onNewConversation?: () => void;
  onOpenActions?: (id: string) => void;
}

function useSafeInsets() {
  try {
    return useSafeAreaInsets();
  } catch {
    return { top: 0, bottom: 0, left: 0, right: 0 };
  }
}

export const ConversationListScreenScreen: React.FC<ConversationListScreenScreenProps> = ({
  childName = 'el niño(a)',
  conversations = [],
  isLoading = false,
  isRefreshing = false,
  onRefresh,
  onSelectConversation,
  onNewConversation,
  onOpenActions,
}) => {
  const insets = useSafeInsets();
  const theme = useCreciendoTheme();
  const [searchQuery, setSearchQuery] = useState('');

  const filteredConversations = conversations.filter((c) =>
    searchQuery.trim()
      ? c.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.lastMessageSnippet?.toLowerCase().includes(searchQuery.toLowerCase())
      : true
  );

  const renderItem = ({ item }: { item: Conversation }) => {
    const avatarBg = item.isPinned ? (theme.brandVaccine ? '#FEF3C7' : '#ECFDF5') : theme.surfaceSubtle;
    const avatarBorder = item.isPinned ? '#F59E0B' : theme.border;
    const iconColor = item.isPinned ? '#D97706' : theme.actionPrimary;

    return (
      <Card style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.cardBorder }]}>
        <Pressable
          onPress={() => onSelectConversation?.(item.id)}
          onLongPress={() => onOpenActions?.(item.id)}
          accessibilityRole="button"
          accessibilityLabel={`Conversación ${item.title}`}
          style={({ pressed }) => [styles.cardPressable, pressed && { backgroundColor: theme.surfaceSubtle }]}
        >
          <CardContent style={styles.cardContent}>
            <View style={styles.row}>
              <View style={[styles.avatar, { backgroundColor: avatarBg, borderColor: avatarBorder }]}>
                <Feather name={item.isPinned ? 'bookmark' : 'message-circle'} size={18} color={iconColor} />
              </View>

              <View style={styles.textContainer}>
                <View style={styles.headerRow}>
                  <Text variant="bodyLarge" style={[styles.titleText, { color: theme.textPrimary }]} numberOfLines={1}>
                    {item.title}
                  </Text>
                  <Text variant="caption" colorRole="muted" style={styles.dateText}>
                    {new Date(item.updatedAt).toLocaleDateString(undefined, {
                      month: 'short',
                      day: 'numeric',
                    })}
                  </Text>
                </View>

                <View style={styles.snippetRow}>
                  <Text variant="bodyMedium" colorRole="muted" numberOfLines={2} style={styles.snippetText}>
                    {item.lastMessageSnippet || 'Nueva consulta iniciada...'}
                  </Text>
                  {item.isPinned && (
                    <View style={[styles.badge, { backgroundColor: '#FEF3C7', borderColor: '#FDE68A' }]}>
                      <Feather name="bookmark" size={10} color="#B45309" style={{ marginRight: 3 }} />
                      <Text variant="caption" style={[styles.badgeText, { color: '#B45309' }]}>
                        Fijada
                      </Text>
                    </View>
                  )}
                </View>
              </View>
            </View>
          </CardContent>
        </Pressable>
      </Card>
    );
  };

  return (
    <View style={styles.container} testID="conversation-list-screen">
      <View style={[styles.header, { paddingTop: Math.max(insets.top, 16) }]}>
        <View style={styles.headerTextContainer}>
          <View style={styles.titleBadgeRow}>
            <Text variant="titleLarge" style={styles.headerTitle}>
              Consultas sobre {childName}
            </Text>
            <View style={styles.statusDot} />
          </View>
          <Text variant="caption" colorRole="muted" style={styles.headerSub}>
            Orientación pediátrica asistida por Creciendo IA
          </Text>
        </View>
        <Button
          testID="new-conversation-button"
          variant="default"
          size="default"
          onPress={onNewConversation}
          accessibilityLabel="Nueva consulta"
          style={styles.newBtn}
        >
          + Nueva
        </Button>
      </View>

      <View style={styles.searchSection}>
        <Input
          placeholder="Buscar consulta o síntoma..."
          value={searchQuery}
          onChangeText={setSearchQuery}
          style={styles.searchInput}
        />
      </View>

      <FlatList
        data={filteredConversations}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          onRefresh ? (
            <RefreshControl refreshing={isRefreshing} onRefresh={onRefresh} tintColor="#059669" />
          ) : undefined
        }
        ListEmptyComponent={
          !isLoading ? (
            <View style={styles.emptyContainer}>
              <View style={[styles.emptyIconContainer, { backgroundColor: theme.surfaceSubtle }]}>
                <Feather name="message-square" size={30} color={theme.textMuted} />
              </View>
              <Text variant="bodyLarge" style={styles.emptyTitle}>
                Sin consultas para {childName}
              </Text>
              <Text variant="bodyMedium" colorRole="muted" style={styles.emptyText}>
                No hay consultas registradas para {childName}. Escribe tu primera pregunta para recibir orientación de salud.
              </Text>
              <Button
                variant="outline"
                size="default"
                onPress={onNewConversation}
                style={styles.emptyButton}
              >
                Iniciar primera consulta
              </Button>
            </View>
          ) : undefined
        }
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  header: {
    paddingHorizontal: 16,
    paddingBottom: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 6,
    elevation: 2,
  },
  headerTextContainer: {
    flex: 1,
    marginRight: 12,
  },
  titleBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  headerTitle: {
    color: '#0F172A',
    fontWeight: '700',
    fontSize: 18,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#10B981',
  },
  headerSub: {
    marginTop: 2,
  },
  newBtn: {
    backgroundColor: '#059669',
    borderRadius: 20,
    paddingHorizontal: 16,
  },
  searchSection: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  searchInput: {
    backgroundColor: '#F8FAFC',
    borderRadius: 16,
    fontSize: 14,
  },
  listContent: {
    padding: 16,
    gap: 12,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderColor: '#E2E8F0',
    borderRadius: 16,
    borderWidth: 1,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 1,
    overflow: 'hidden',
  },
  cardPressable: {
    padding: 14,
  },
  cardPressed: {
    backgroundColor: '#F8FAFC',
  },
  cardContent: {
    padding: 0,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarIcon: {
    fontSize: 18,
  },
  textContainer: {
    flex: 1,
    gap: 4,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  titleText: {
    fontWeight: '600',
    color: '#0F172A',
    fontSize: 15,
    flex: 1,
    marginRight: 8,
  },
  snippetRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  snippetText: {
    flex: 1,
    fontSize: 13,
    lineHeight: 18,
  },
  dateText: {
    fontSize: 11,
  },
  badge: {
    backgroundColor: '#ECFDF5',
    borderColor: '#A7F3D0',
    borderWidth: 1,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 12,
  },
  badgeText: {
    color: '#047857',
    fontWeight: '600',
    fontSize: 10,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 48,
    paddingHorizontal: 24,
    gap: 12,
  },
  emptyIconContainer: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  emptyEmoji: {
    fontSize: 28,
  },
  emptyTitle: {
    color: '#0F172A',
    fontWeight: '700',
    fontSize: 16,
  },
  emptyText: {
    color: '#64748B',
    textAlign: 'center',
    lineHeight: 20,
    fontSize: 13,
  },
  emptyButton: {
    marginTop: 8,
    borderRadius: 20,
    borderColor: '#059669',
  },
});

