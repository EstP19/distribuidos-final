import React from 'react';
import { StyleSheet, TouchableOpacity } from 'react-native';
import { Card, CardContent, Text, useCreciendoTheme, View } from '../../../ui';

export interface ActionItemData {
  id: string;
  title: string;
  subtitle?: string;
  priority: 'high' | 'medium' | 'low';
}

export interface NextActionsSectionProps {
  actions?: readonly ActionItemData[];
  onPressAction?: (actionId: string) => void;
}

export const NextActionsSection: React.FC<NextActionsSectionProps> = ({
  actions = [],
  onPressAction,
}) => {
  const theme = useCreciendoTheme();
  if (!actions || actions.length === 0) {
    return null;
  }

  return (
    <Card style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]} testID="next-actions-section">
      <CardContent style={styles.cardContent}>
        <Text variant="bodyLarge" style={styles.sectionHeader}>
          📋 Próximas Acciones Preventivas
        </Text>

        <View style={styles.list}>
          {actions.map((item) => (
            <TouchableOpacity
              key={item.id}
              onPress={() => onPressAction?.(item.id)}
              accessibilityRole="button"
              accessibilityLabel={`Acción: ${item.title}`}
              style={styles.actionRow}
              testID={`action-item-${item.id}`}
            >
              <View style={styles.actionInfo}>
                <Text variant="bodyMedium" style={styles.actionTitle}>
                  {item.title}
                </Text>
                {item.subtitle && (
                  <Text variant="caption" colorRole="muted">
                    {item.subtitle}
                  </Text>
                )}
              </View>
              <View style={[styles.priorityBadge, { backgroundColor: item.priority === 'high' ? theme.errorBackground : item.priority === 'medium' ? theme.attentionBackground : theme.surfaceSubtle }]} accessibilityLabel={`Prioridad ${item.priority}`}>
                <Text variant="caption" colorRole="primary" style={styles.badgeText}>
                  {item.priority === 'high' ? 'Prioritario' : item.priority === 'medium' ? 'Pendiente' : 'Sugerido'}
                </Text>
              </View>
            </TouchableOpacity>
          ))}
        </View>
      </CardContent>
    </Card>
  );
};

const styles = StyleSheet.create({
  card: {
  },
  cardContent: {
    gap: 12,
  },
  sectionHeader: {
    fontWeight: '700',
  },
  list: {
    gap: 12,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: 'transparent',
    minHeight: 44,
  },
  actionInfo: {
    flex: 1,
    paddingRight: 8,
    gap: 2,
  },
  actionTitle: {
    fontWeight: '600',
  },
  priorityBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  badgeText: {
    fontWeight: '600',
    fontSize: 11,
  },
});
