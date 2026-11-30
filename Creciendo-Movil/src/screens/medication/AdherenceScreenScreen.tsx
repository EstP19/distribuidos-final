import React, { useMemo, useCallback } from 'react';
import { FlatList, ListRenderItemInfo, StyleSheet, View } from 'react-native';
import { MedicationIntakeRecord, MedicationPlan } from '../../modules/medication/medication-contracts';
import { Button } from '../../ui/button';
import { Card, CardContent } from '../../ui/card';
import { Text } from '../../ui/text';

export interface AdherenceScreenScreenProps {
  plans: MedicationPlan[];
  records: MedicationIntakeRecord[];
  onMarkTaken: (recordId: string) => void;
  onOmit: (recordId: string) => void;
  onPostpone: (recordId: string) => void;
  onNewPlan?: () => void;
  hasPendingSync?: boolean;
}

export function AdherenceScreenScreen({
  plans,
  records,
  onMarkTaken,
  onOmit,
  onPostpone,
  onNewPlan,
  hasPendingSync = false,
}: AdherenceScreenScreenProps): React.JSX.Element {
  const planMap = useMemo(() => {
    const map = new Map<string, MedicationPlan>();
    for (let i = 0; i < plans.length; i++) {
      map.set(plans[i].id, plans[i]);
    }
    return map;
  }, [plans]);

  const keyExtractor = useCallback((r: MedicationIntakeRecord) => r.id, []);

  const renderItem = useCallback(
    ({ item }: ListRenderItemInfo<MedicationIntakeRecord>) => {
      const matchingPlan = planMap.get(item.planId);
      const timeFormatted = item.scheduledAt.split('T')[1]?.substring(0, 5) || item.scheduledAt;

      let statusBadgeColor = '#6B7280';
      let statusText = 'Pendiente';

      if (item.status === 'TAKEN') {
        statusBadgeColor = '#16A34A';
        statusText = 'Tomado';
      } else if (item.status === 'OMITTED') {
        statusBadgeColor = '#DC2626';
        statusText = 'Omitido';
      } else if (item.status === 'POSTPONED') {
        statusBadgeColor = '#D97706';
        statusText = 'Pospuesto';
      }

      return (
        <Card style={styles.recordCard} testID={`intake-record-${item.id}`}>
          <CardContent style={styles.recordContent}>
            <View style={styles.recordHeader}>
              <Text style={styles.medicineName}>
                {matchingPlan ? matchingPlan.medicineName : 'Medicamento'}
              </Text>
              <Text style={[styles.statusBadge, { color: statusBadgeColor }]}>{statusText}</Text>
            </View>

            <Text style={styles.timeText}>
              Hora programada: <Text style={styles.boldText}>{timeFormatted}</Text>
            </Text>

            {matchingPlan ? (
              <Text style={styles.doseText}>
                Dosis: {matchingPlan.declaredQuantity} {matchingPlan.quantityUnit} ({matchingPlan.route})
              </Text>
            ) : null}

            {item.status === 'PENDING' ? (
              <View style={styles.actionButtons}>
                <Button
                  testID={`mark-taken-${item.id}`}
                  size="sm"
                  onPress={() => onMarkTaken(item.id)}
                >
                  Registrar Toma
                </Button>
                <Button
                  testID={`postpone-${item.id}`}
                  size="sm"
                  variant="outline"
                  onPress={() => onPostpone(item.id)}
                >
                  Posponer
                </Button>
                <Button
                  testID={`omit-${item.id}`}
                  size="sm"
                  variant="ghost"
                  onPress={() => onOmit(item.id)}
                >
                  Omitir
                </Button>
              </View>
            ) : null}
          </CardContent>
        </Card>
      );
    },
    [planMap, onMarkTaken, onPostpone, onOmit]
  );

  const { takenCount, totalCount } = useMemo(() => {
    let taken = 0;
    for (let i = 0; i < records.length; i++) {
      if (records[i].status === 'TAKEN') taken++;
    }
    return { takenCount: taken, totalCount: records.length };
  }, [records]);

  if (records.length === 0) {
    return (
      <View style={styles.container} testID="adherence-screen-empty">
        <Card style={styles.emptyCard}>
          <CardContent style={styles.emptyContent}>
            <Text style={styles.emptyTitle}>Seguimiento de Adherencia</Text>
            <Text style={styles.emptyText}>
              No hay tomas de medicamento registradas ni pendientes para el día de hoy.
            </Text>
            {onNewPlan ? (
              <Button testID="add-plan-btn" style={styles.addPlanBtn} onPress={onNewPlan}>
                + Registrar Nuevo Plan
              </Button>
            ) : null}
          </CardContent>
        </Card>
      </View>
    );
  }

  return (
    <View style={styles.container} testID="adherence-screen">
      {hasPendingSync ? (
        <View style={styles.syncBanner} testID="pending-sync-banner">
          <Text style={styles.syncText}>
            Sincronizando registros de tomas con el servidor...
          </Text>
        </View>
      ) : null}

      <FlatList
        data={records}
        keyExtractor={keyExtractor}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
        initialNumToRender={10}
        maxToRenderPerBatch={10}
        windowSize={5}
        removeClippedSubviews
        ListHeaderComponent={
          <View style={styles.headerBox}>
            <Card style={styles.heroBanner}>
              <CardContent style={styles.heroBannerContent}>
                <Text style={styles.heroSub}>HOY</Text>
                <Text style={styles.heroTitle}>
                  {takenCount} de {totalCount} tomas
                </Text>
                <Text style={styles.heroMessage}>
                  {takenCount === totalCount && totalCount > 0
                    ? '¡Excelente! Todas las tomas completadas.'
                    : '¡Buen progreso! Sigue las indicaciones del pediatra.'}
                </Text>
                <View style={styles.progressBarWrapper}>
                  <View style={styles.progressBarTrack}>
                    <View
                      style={[
                        styles.progressBarFill,
                        {
                          width:
                            totalCount > 0
                              ? `${Math.min(100, Math.round((takenCount / totalCount) * 100))}%`
                              : '0%',
                        },
                      ]}
                    />
                  </View>
                  <Text style={styles.progressPercent}>
                    {totalCount > 0 ? Math.round((takenCount / totalCount) * 100) : 0}%
                  </Text>
                </View>
              </CardContent>
            </Card>

            <View style={styles.sectionHeaderRow}>
              <Text style={styles.sectionHeaderTitle}>Cronograma del Día</Text>
              {onNewPlan ? (
                <Button
                  testID="add-plan-btn"
                  variant="outline"
                  size="sm"
                  style={styles.newPlanHeaderBtn}
                  onPress={onNewPlan}
                >
                  + Plan
                </Button>
              ) : null}
            </View>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  listContent: {
    padding: 16,
    gap: 12,
    paddingBottom: 32,
  },
  headerBox: {
    marginBottom: 8,
    gap: 14,
  },
  heroBanner: {
    backgroundColor: '#0284C7',
    borderRadius: 20,
    borderWidth: 0,
    padding: 18,
    shadowColor: '#0284C7',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 10,
    elevation: 4,
  },
  heroBannerContent: {
    gap: 6,
  },
  heroSub: {
    fontSize: 11,
    fontWeight: '800',
    color: '#BAE6FD',
    letterSpacing: 1,
  },
  heroTitle: {
    fontSize: 24,
    fontWeight: '900',
    color: '#FFFFFF',
  },
  heroMessage: {
    fontSize: 13,
    color: '#E0F2FE',
    lineHeight: 18,
  },
  progressBarWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 8,
  },
  progressBarTrack: {
    flex: 1,
    height: 6,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: '#FFFFFF',
    borderRadius: 3,
  },
  progressPercent: {
    fontSize: 12,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 4,
  },
  sectionHeaderTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#0F172A',
  },
  newPlanHeaderBtn: {
    borderRadius: 14,
    borderColor: '#0284C7',
  },
  syncBanner: {
    backgroundColor: '#EFF6FF',
    borderColor: '#93C5FD',
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    margin: 16,
    marginBottom: 0,
  },
  syncText: {
    fontSize: 12,
    color: '#1E40AF',
    fontWeight: '600',
  },
  emptyCard: {
    backgroundColor: '#FFFFFF',
    borderColor: '#E2E8F0',
    borderWidth: 1,
    borderRadius: 20,
    margin: 16,
  },
  emptyContent: {
    padding: 32,
    alignItems: 'center',
    gap: 10,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#0F172A',
  },
  emptyText: {
    fontSize: 13,
    color: '#64748B',
    textAlign: 'center',
    lineHeight: 18,
  },
  addPlanBtn: {
    marginTop: 8,
    borderRadius: 14,
    backgroundColor: '#0284C7',
  },
  recordCard: {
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
  recordContent: {
    padding: 16,
    gap: 8,
  },
  recordHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  medicineName: {
    fontSize: 16,
    fontWeight: '800',
    color: '#0F172A',
  },
  statusBadge: {
    fontSize: 11,
    fontWeight: '800',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    backgroundColor: '#F8FAFC',
  },
  timeText: {
    fontSize: 13,
    color: '#64748B',
  },
  boldText: {
    fontWeight: '800',
    color: '#0F172A',
  },
  doseText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#0284C7',
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#F8FAFC',
    paddingTop: 10,
  },
});
