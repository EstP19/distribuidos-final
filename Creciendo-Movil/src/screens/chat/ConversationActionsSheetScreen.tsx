import React from 'react';
import { Pressable, StyleSheet } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { Button, Card, CardContent, Text, View, useCreciendoTheme } from '../../ui';

export interface ConversationActionsSheetScreenProps {
  conversationTitle?: string;
  isPinned?: boolean;
  isArchived?: boolean;
  onRename?: () => void;
  onTogglePin?: () => void;
  onToggleArchive?: () => void;
  onDelete?: () => void;
  onClose?: () => void;
}

export const ConversationActionsSheetScreen: React.FC<ConversationActionsSheetScreenProps> = ({
  conversationTitle = 'Consulta',
  isPinned = false,
  isArchived = false,
  onRename,
  onTogglePin,
  onToggleArchive,
  onDelete,
  onClose,
}) => {
  const theme = useCreciendoTheme();

  return (
    <View style={styles.overlay} testID="conversation-actions-sheet">
      <Card style={[styles.sheetCard, { backgroundColor: theme.surface, borderColor: theme.cardBorder }]}>
        <CardContent style={styles.sheetContent}>
          <View style={[styles.handleIndicator, { backgroundColor: theme.border }]} />

          <View style={styles.header}>
            <Text variant="titleMedium" numberOfLines={1} style={[styles.title, { color: theme.textPrimary }]}>
              {conversationTitle}
            </Text>
            <Text variant="caption" colorRole="muted">
              Opciones de la consulta
            </Text>
          </View>

          <View style={styles.actionList}>
            <Pressable
              style={({ pressed }) => [styles.actionRow, pressed && { backgroundColor: theme.surfaceSubtle }]}
              onPress={onRename}
              accessibilityRole="button"
              accessibilityLabel="Cambiar nombre de conversación"
            >
              <View style={[styles.actionIconBox, { backgroundColor: theme.surfaceSubtle }]}>
                <Feather name="edit-2" size={16} color={theme.textPrimary} />
              </View>
              <Text variant="bodyLarge" style={[styles.actionText, { color: theme.textPrimary }]}>
                Cambiar nombre
              </Text>
            </Pressable>

            <Pressable
              style={({ pressed }) => [styles.actionRow, pressed && { backgroundColor: theme.surfaceSubtle }]}
              onPress={onTogglePin}
              accessibilityRole="button"
              accessibilityLabel={isPinned ? 'Desfijar conversación' : 'Fijar conversación'}
            >
              <View style={[styles.actionIconBox, { backgroundColor: isPinned ? '#FEF3C7' : theme.surfaceSubtle }]}>
                <Feather name="bookmark" size={16} color={isPinned ? '#D97706' : theme.textPrimary} />
              </View>
              <Text variant="bodyLarge" style={[styles.actionText, { color: theme.textPrimary }]}>
                {isPinned ? 'Desfijar conversación' : 'Fijar conversación'}
              </Text>
            </Pressable>

            <Pressable
              style={({ pressed }) => [styles.actionRow, pressed && { backgroundColor: theme.surfaceSubtle }]}
              onPress={onToggleArchive}
              accessibilityRole="button"
              accessibilityLabel={isArchived ? 'Desarchivar consulta' : 'Archivar consulta'}
            >
              <View style={[styles.actionIconBox, { backgroundColor: theme.surfaceSubtle }]}>
                <Feather name="archive" size={16} color={theme.textPrimary} />
              </View>
              <Text variant="bodyLarge" style={[styles.actionText, { color: theme.textPrimary }]}>
                {isArchived ? 'Desarchivar consulta' : 'Archivar consulta'}
              </Text>
            </Pressable>

            <Pressable
              style={({ pressed }) => [styles.actionRow, styles.destructiveRow, pressed && { backgroundColor: theme.errorBackground }]}
              onPress={onDelete}
              accessibilityRole="button"
              accessibilityLabel="Eliminar consulta"
            >
              <View style={[styles.actionIconBox, { backgroundColor: theme.errorBackground }]}>
                <Feather name="trash-2" size={16} color={theme.error} />
              </View>
              <Text variant="bodyLarge" style={[styles.destructiveText, { color: theme.error }]}>
                Eliminar consulta
              </Text>
            </Pressable>
          </View>

          {onClose ? (
            <Button variant="outline" size="default" onPress={onClose} style={styles.cancelButton}>
              Cancelar
            </Button>
          ) : null}
        </CardContent>
      </Card>
    </View>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0, 0, 0, 0.55)',
  },
  sheetCard: {
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    borderBottomLeftRadius: 0,
    borderBottomRightRadius: 0,
    marginVertical: 0,
    paddingBottom: 28,
    borderWidth: 1,
  },
  sheetContent: {
    paddingHorizontal: 20,
    paddingTop: 12,
  },
  handleIndicator: {
    width: 44,
    height: 5,
    borderRadius: 3,
    alignSelf: 'center',
    marginBottom: 16,
  },
  header: {
    marginBottom: 16,
    gap: 4,
  },
  title: {
    fontWeight: '700',
  },
  actionList: {
    gap: 4,
    marginBottom: 20,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderRadius: 14,
    gap: 14,
    minHeight: 48,
  },
  actionIconBox: {
    width: 36,
    height: 36,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  destructiveRow: {},
  actionText: {
    fontWeight: '600',
    fontSize: 15,
  },
  destructiveText: {
    fontWeight: '600',
    fontSize: 15,
  },
  cancelButton: {
    borderRadius: 16,
    minHeight: 48,
  },
});
