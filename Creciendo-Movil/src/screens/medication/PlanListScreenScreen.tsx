import React, { useCallback } from 'react';
import { FlatList, ListRenderItemInfo, StyleSheet, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { MedicationPlan } from '../../modules/medication/medication-contracts';
import { Button } from '../../ui/button';
import { Card, CardContent } from '../../ui/card';
import { Text } from '../../ui/text';
import { useCreciendoTheme } from '../../ui/semantic-theme';

export interface PlanListScreenScreenProps {
  plans: MedicationPlan[];
  onSelectPlan: (plan: MedicationPlan) => void;
  onNewPlan: () => void;
  onAdherenceSchedule: () => void;
}

export function PlanListScreenScreen({
  plans,
  onSelectPlan,
  onNewPlan,
  onAdherenceSchedule,
}: PlanListScreenScreenProps): React.JSX.Element {
  const theme = useCreciendoTheme();
  const keyExtractor = useCallback((item: MedicationPlan) => item.id, []);

  const renderItem = useCallback(
    ({ item }: ListRenderItemInfo<MedicationPlan>) => (
      <Card
        testID={`plan-card-${item.id}`}
        style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.cardBorder }]}
        onPress={() => onSelectPlan(item)}
      >
        <CardContent style={styles.cardContent}>
          <View style={styles.headerRow}>
            <Text style={[styles.medicineName, { color: theme.textPrimary }]}>{item.medicineName}</Text>
            <View
              style={[
                styles.stateBadge,
                item.planState === 'ACTIVE'
                  ? styles.badgeActive
                  : item.planState === 'SUSPENDED'
                  ? styles.badgeSuspended
                  : styles.badgeCompleted,
              ]}
            >
              <Text style={styles.badgeText}>{item.planState}</Text>
            </View>
          </View>

          <Text style={[styles.detailText, { color: theme.textSecondary }]}>
            Dosis: {item.declaredQuantity} {item.quantityUnit} ({item.route})
          </Text>
          {item.concentration ? (
            <Text style={[styles.detailText, { color: theme.textSecondary }]}>Concentración: {item.concentration}</Text>
          ) : null}

          <View style={styles.footerRow}>
            <Text style={styles.provenanceText}>Origen: {item.provenance}</Text>
            {item.validationCode !== 'VALID' ? (
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                <Feather name="alert-triangle" size={12} color="#D97706" />
                <Text style={styles.warningText}>{item.validationCode}</Text>
              </View>
            ) : null}
          </View>
        </CardContent>
      </Card>
    ),
    [onSelectPlan, theme]
  );

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]} testID="plan-list-screen">
      <View style={styles.headerSection}>
        <Text style={styles.screenTitle}>Planes de Medicamentos</Text>
        <Text style={styles.disclaimerText}>
          Esta herramienta organiza y recuerda indicaciones autorizadas. No diagnostica ni prescribe medicamentos.
        </Text>
      </View>

      <View style={styles.actionRow}>
        <Button testID="new-plan-btn" onPress={onNewPlan}>
          + Registrar Medicamento
        </Button>
        <Button testID="adherence-schedule-btn" variant="outline" onPress={onAdherenceSchedule}>
          Ver Horarios del Día
        </Button>
      </View>

      {plans.length === 0 ? (
        <Card style={styles.emptyCard} testID="empty-plans-card">
          <CardContent style={styles.emptyContent}>
            <Text style={styles.emptyTitle}>Sin Medicamentos Activos</Text>
            <Text style={styles.emptyMessage}>
              No hay planes de medicamentos registrados para este perfil de niño(a).
            </Text>
          </CardContent>
        </Card>
      ) : (
        <FlatList
          data={plans}
          keyExtractor={keyExtractor}
          renderItem={renderItem}
          contentContainerStyle={styles.listContent}
          initialNumToRender={10}
          maxToRenderPerBatch={10}
          windowSize={5}
          removeClippedSubviews
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
    padding: 16,
  },
  headerSection: {
    marginBottom: 16,
    gap: 6,
  },
  screenTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: '#0F172A',
  },
  disclaimerText: {
    fontSize: 12,
    color: '#64748B',
    lineHeight: 16,
  },
  actionRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  listContent: {
    gap: 12,
    paddingBottom: 32,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderColor: '#E2E8F0',
    borderWidth: 1,
    borderRadius: 16,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.03,
    shadowRadius: 4,
    elevation: 1,
  },
  cardContent: {
    padding: 16,
    gap: 6,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  medicineName: {
    fontSize: 16,
    fontWeight: '800',
    color: '#0F172A',
  },
  stateBadge: {
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 12,
  },
  badgeActive: {
    backgroundColor: '#DCFCE7',
  },
  badgeSuspended: {
    backgroundColor: '#FEF3C7',
  },
  badgeCompleted: {
    backgroundColor: '#F1F5F9',
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#334155',
  },
  detailText: {
    fontSize: 13,
    color: '#334155',
    fontWeight: '500',
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#F8FAFC',
    paddingTop: 8,
  },
  provenanceText: {
    fontSize: 11,
    color: '#64748B',
  },
  warningText: {
    fontSize: 11,
    color: '#D97706',
    fontWeight: '700',
  },
  emptyCard: {
    backgroundColor: '#FFFFFF',
    borderColor: '#E2E8F0',
    borderWidth: 1,
    borderRadius: 16,
    marginTop: 12,
  },
  emptyContent: {
    padding: 32,
    alignItems: 'center',
    gap: 8,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#334155',
  },
  emptyMessage: {
    fontSize: 13,
    color: '#64748B',
    textAlign: 'center',
    lineHeight: 18,
  },
});
