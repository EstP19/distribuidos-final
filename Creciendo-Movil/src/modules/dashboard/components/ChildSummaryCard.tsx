import React from 'react';
import { Pressable, StyleSheet } from 'react-native';
import { Card, CardContent, Text, useCreciendoTheme, View } from '../../../ui';

export interface ChildSummaryCardProps {
  childId?: string;
  childName: string;
  ageMonths?: number;
  birthDate: string;
  countryOfCare: 'CO' | 'US';
  lastUpdatedAt?: string;
  onEditProfile?: () => void;
}

export const ChildSummaryCard: React.FC<ChildSummaryCardProps> = ({
  childName,
  ageMonths,
  birthDate,
  countryOfCare,
  lastUpdatedAt,
  onEditProfile,
}) => {
  const theme = useCreciendoTheme();
  return (
    <Card style={styles.card} testID="child-summary-card">
      <CardContent style={styles.cardContent}>
        <View style={styles.headerRow}>
          <View style={styles.identityGroup}>
            <Text variant="titleMedium" style={styles.name}>
              {childName}
            </Text>
            <Text variant="caption" colorRole="muted">{ageMonths === undefined ? `Nacimiento: ${birthDate}` : `${ageMonths} meses`}</Text>
          </View>
          {onEditProfile && (
            <Pressable
              onPress={onEditProfile}
              accessibilityRole="button"
              accessibilityLabel="Editar perfil del niño"
              style={styles.editButton}
              testID="edit-profile-button"
            >
              <Text variant="caption" colorRole="action">
                Editar
              </Text>
            </Pressable>
          )}
        </View>

        <View style={styles.divider} />

        <View style={styles.metaRow}>
          <Text variant="caption" colorRole="muted">
            País de cuidado: <Text variant="caption" style={[styles.metaValue, { color: theme.textSecondary }]}>{countryOfCare === 'CO' ? 'Colombia' : 'Estados Unidos'}</Text>
          </Text>
        </View>
        {lastUpdatedAt ? <Text variant="caption" colorRole="muted">Actualizado: {lastUpdatedAt}</Text> : null}
      </CardContent>
    </Card>
  );
};

const styles = StyleSheet.create({
  card: {},
  cardContent: {
    gap: 12,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  identityGroup: {
    gap: 2,
  },
  name: {
    fontWeight: '700',
  },
  divider: {
    height: 1,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  metaValue: {
    fontWeight: '600',
  },
  editButton: {
    minHeight: 44,
    minWidth: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
