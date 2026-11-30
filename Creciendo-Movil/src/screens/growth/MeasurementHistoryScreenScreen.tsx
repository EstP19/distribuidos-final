import React, { useMemo, useCallback } from 'react';
import { FlatList, ListRenderItemInfo, Pressable, RefreshControl, StyleSheet, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { Button } from '../../ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../../ui/card';
import { Text } from '../../ui/text';
import { useCreciendoTheme } from '../../ui/semantic-theme';
import { AnthropometryMeasurement, GrowthMeasurementType } from '../../modules/growth/growth-contracts';

export interface MeasurementHistoryScreenScreenProps {
  measurements: AnthropometryMeasurement[];
  activeFilter?: GrowthMeasurementType | 'ALL';
  isLoading?: boolean;
  loadError?: string;
  onSelectFilter?: (filter: GrowthMeasurementType | 'ALL') => void;
  onRetry?: () => void;
  onRefresh?: () => void;
  onNewMeasurement?: () => void;
  onSelectMeasurement?: (measurement: AnthropometryMeasurement) => void;
  onViewCharts?: () => void;
  onBack?: () => void;
  childName?: string;
}

const METRIC_LABELS: Record<GrowthMeasurementType, string> = {
  WEIGHT: 'Peso',
  LENGTH_HEIGHT: 'Talla / Estatura',
  HEAD_CIRCUMFERENCE: 'Perímetro Cefálico',
};

const FILTERS: readonly (GrowthMeasurementType | 'ALL')[] = [
  'ALL',
  'WEIGHT',
  'LENGTH_HEIGHT',
  'HEAD_CIRCUMFERENCE',
] as const;

export function MeasurementHistoryScreenScreen({
  measurements,
  activeFilter = 'ALL',
  isLoading = false,
  loadError,
  onSelectFilter,
  onNewMeasurement,
  onRetry,
  onRefresh,
  onSelectMeasurement,
  onViewCharts,
  onBack,
  childName = 'Esteban',
}: MeasurementHistoryScreenScreenProps): React.JSX.Element {
  const theme = useCreciendoTheme();

  const sortedMeasurements = useMemo(() => {
    return [...measurements].sort(
      (a, b) => new Date(b.measuredAt).getTime() - new Date(a.measuredAt).getTime()
    );
  }, [measurements]);

  const filtered = useMemo(() => {
    if (activeFilter === 'ALL') return sortedMeasurements;
    return sortedMeasurements.filter((m) => m.measurementType === activeFilter);
  }, [sortedMeasurements, activeFilter]);

  const latestWeight = useMemo(
    () => sortedMeasurements.find((m) => m.measurementType === 'WEIGHT'),
    [sortedMeasurements]
  );
  const latestHeight = useMemo(
    () => sortedMeasurements.find((m) => m.measurementType === 'LENGTH_HEIGHT'),
    [sortedMeasurements]
  );
  const latestHead = useMemo(
    () => sortedMeasurements.find((m) => m.measurementType === 'HEAD_CIRCUMFERENCE'),
    [sortedMeasurements]
  );

  const formatMetricLabel = useCallback((type: GrowthMeasurementType) => {
    return METRIC_LABELS[type] ?? type;
  }, []);

  const keyExtractor = useCallback((item: AnthropometryMeasurement) => item.id, []);

  const getMetricVisuals = (type: GrowthMeasurementType) => {
    switch (type) {
      case 'WEIGHT':
        return { icon: 'activity' as const, bg: '#E0F2FE', color: '#0284C7', badge: '#BAE6FD' };
      case 'LENGTH_HEIGHT':
        return { icon: 'maximize-2' as const, bg: '#DCFCE7', color: '#16A34A', badge: '#BBF7D0' };
      case 'HEAD_CIRCUMFERENCE':
        return { icon: 'target' as const, bg: '#F3E8FF', color: '#9333EA', badge: '#E9D5FF' };
      default:
        return { icon: 'disc' as const, bg: '#F1F5F9', color: '#475569', badge: '#E2E8F0' };
    }
  };

  const renderItem = useCallback(
    ({ item }: ListRenderItemInfo<AnthropometryMeasurement>) => {
      const visual = getMetricVisuals(item.measurementType);
      const isClinician = item.source === 'CLINICIAN_ENTRY';

      return (
        <View style={[styles.itemCard, { backgroundColor: theme.surface, borderColor: theme.cardBorder }]} testID={`measurement-item-${item.id}`}>
          <View style={styles.itemLeft}>
            <View style={[styles.metricIconBox, { backgroundColor: visual.bg }]}>
              <Feather name={visual.icon} size={20} color={visual.color} />
            </View>
            <View style={styles.itemMain}>
              <View style={styles.titleRow}>
                <Text style={[styles.itemTitle, { color: theme.textPrimary }]}>{formatMetricLabel(item.measurementType)}</Text>
                {isClinician && (
                  <View style={styles.provenanceBadge}>
                    <Text style={styles.provenanceBadgeText}>Clínico</Text>
                  </View>
                )}
              </View>
              <Text style={[styles.itemValue, { color: theme.textPrimary }]}>
                {item.value} <Text style={[styles.itemUnit, { color: theme.textSecondary }]}>{item.unit}</Text>
              </Text>
              <Text style={[styles.itemDate, { color: theme.textSecondary }]}>
                {item.measuredAt.substring(0, 10)}
                {item.method ? ` • ${item.method.replace(/_/g, ' ').toLowerCase()}` : ''}
              </Text>
            </View>
          </View>

          <View style={styles.itemRight}>
            {onSelectMeasurement && (
              <Button
                testID={`detail-btn-${item.id}`}
                variant="ghost"
                size="sm"
                style={styles.detailBtn}
                onPress={() => onSelectMeasurement(item)}
              >
                Ver Detalle
              </Button>
            )}
          </View>
        </View>
      );
    },
    [formatMetricLabel, onSelectMeasurement, theme]
  );

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]} testID="measurement-history-screen">
      <Card style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.cardBorder }]}>
        <CardHeader style={styles.headerRow}>
          <View style={styles.titleWithBack}>
            {onBack && (
              <Pressable
                testID="history-back-btn"
                accessibilityRole="button"
                accessibilityLabel="Volver al inicio"
                style={({ pressed }) => [styles.backArrowBtn, { backgroundColor: theme.surface, borderColor: theme.border }, pressed && styles.btnPressed]}
                onPress={onBack}
              >
                <Feather name="arrow-left" size={22} color={theme.textPrimary} />
              </Pressable>
            )}
            <View>
              <CardTitle style={[styles.headerTitle, { color: theme.textPrimary }]}>Historial de Crecimiento</CardTitle>
              <Text style={[styles.headerSubtitle, { color: theme.textSecondary }]}>Seguimiento somatométrico de {childName}</Text>
            </View>
          </View>
          {onViewCharts && (
            <Button
              testID="view-charts-btn"
              variant="outline"
              size="sm"
              style={styles.chartsBtn}
              onPress={onViewCharts}
            >
              Curvas de Crecimiento
            </Button>
          )}
        </CardHeader>
        <CardContent style={styles.content}>
          <View style={styles.heroRow}>
            <View style={[styles.heroMetricCard, { backgroundColor: theme.surfaceSubtle, borderColor: theme.border }]}>
              <View style={[styles.heroIconCircle, { backgroundColor: '#E0F2FE' }]}>
                <Feather name="activity" size={16} color="#0284C7" />
              </View>
              <Text style={[styles.heroMetricLabel, { color: theme.textSecondary }]}>Peso</Text>
              <Text style={[styles.heroMetricValue, { color: theme.textPrimary }]}>
                {latestWeight ? `${latestWeight.value} ${latestWeight.unit}` : '--'}
              </Text>
              <Text style={[styles.heroMetricSub, { color: theme.textMuted }]}>
                {latestWeight ? latestWeight.measuredAt.slice(0, 10) : 'Pendiente'}
              </Text>
            </View>

            <View style={[styles.heroMetricCard, { backgroundColor: theme.surfaceSubtle, borderColor: theme.border }]}>
              <View style={[styles.heroIconCircle, { backgroundColor: '#DCFCE7' }]}>
                <Feather name="maximize-2" size={16} color="#16A34A" />
              </View>
              <Text style={[styles.heroMetricLabel, { color: theme.textSecondary }]}>Talla</Text>
              <Text style={[styles.heroMetricValue, { color: theme.textPrimary }]}>
                {latestHeight ? `${latestHeight.value} ${latestHeight.unit}` : '--'}
              </Text>
              <Text style={[styles.heroMetricSub, { color: theme.textMuted }]}>
                {latestHeight ? latestHeight.measuredAt.slice(0, 10) : 'Pendiente'}
              </Text>
            </View>

            <View style={[styles.heroMetricCard, { backgroundColor: theme.surfaceSubtle, borderColor: theme.border }]}>
              <View style={[styles.heroIconCircle, { backgroundColor: '#F3E8FF' }]}>
                <Feather name="target" size={16} color="#9333EA" />
              </View>
              <Text style={[styles.heroMetricLabel, { color: theme.textSecondary }]}>Cefálico</Text>
              <Text style={[styles.heroMetricValue, { color: theme.textPrimary }]}>
                {latestHead ? `${latestHead.value} ${latestHead.unit}` : '--'}
              </Text>
              <Text style={[styles.heroMetricSub, { color: theme.textMuted }]}>
                {latestHead ? latestHead.measuredAt.slice(0, 10) : 'Pendiente'}
              </Text>
            </View>
          </View>

          <View style={styles.filtersRow}>
            {FILTERS.map((filter) => {
              const isActive = activeFilter === filter;
              return (
                <Button
                  key={filter}
                  testID={`filter-${filter.toLowerCase()}-btn`}
                  variant={isActive ? 'default' : 'outline'}
                  size="sm"
                  style={[styles.filterPill, isActive && styles.filterPillActive]}
                  onPress={() => onSelectFilter?.(filter)}
                >
                  {filter === 'ALL' ? 'Todos' : formatMetricLabel(filter)}
                </Button>
              );
            })}
          </View>

          {isLoading && !onRefresh ? (
            <View style={styles.loadingBox}>
              <Text style={styles.emptyText} testID="history-loading-text">
                Cargando mediciones...
              </Text>
            </View>
          ) : loadError ? (
            <View style={styles.errorBox} testID="history-error-state" accessibilityRole="alert">
              <Text style={styles.errorTitle}>No se pudo cargar el historial</Text>
              <Text style={styles.errorText}>{loadError}</Text>
              {onRetry && (
                <Button testID="history-retry-btn" variant="outline" onPress={onRetry}>
                  Reintentar
                </Button>
              )}
            </View>
          ) : filtered.length === 0 ? (
            <View style={styles.emptyBox} testID="history-empty-state">
              <View style={styles.emptyIconCircle}>
                <Feather name="trending-up" size={32} color="#0284C7" />
              </View>
              <Text style={styles.emptyTitle}>Sin registros</Text>
              <Text style={styles.emptyText}>No hay registros de medición para este filtro.</Text>
              <Text style={styles.emptySubtext}>
                Registra periódicamente el peso y talla de {childName} para monitorear su crecimiento según las curvas de la OMS.
              </Text>
            </View>
          ) : (
            <FlatList
              data={filtered}
              keyExtractor={keyExtractor}
              renderItem={renderItem}
              testID="history-list"
              contentContainerStyle={styles.listContainer}
              initialNumToRender={10}
              maxToRenderPerBatch={10}
              windowSize={5}
              removeClippedSubviews
              refreshControl={
                onRefresh ? (
                  <RefreshControl refreshing={isLoading} onRefresh={onRefresh} colors={['#0284C7']} />
                ) : undefined
              }
            />
          )}

          {onNewMeasurement && (
            <Button
              testID="new-measurement-btn"
              variant="default"
              style={styles.newBtn}
              onPress={onNewMeasurement}
            >
              + Registrar Nueva Medición
            </Button>
          )}
        </CardContent>
      </Card>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
    padding: 16,
  },
  card: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    borderColor: '#E2E8F0',
    borderWidth: 1,
    padding: 16,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 12,
    elevation: 3,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  titleWithBack: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  backArrowBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#F1F5F9',
    justifyContent: 'center',
    alignItems: 'center',
  },
  btnPressed: {
    opacity: 0.7,
    transform: [{ scale: 0.96 }],
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#0F172A',
  },
  headerSubtitle: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 2,
  },
  chartsBtn: {
    borderRadius: 20,
    borderColor: '#0284C7',
  },
  content: {
    gap: 14,
    flex: 1,
    paddingTop: 12,
  },
  heroRow: {
    flexDirection: 'row',
    gap: 8,
  },
  heroMetricCard: {
    flex: 1,
    backgroundColor: '#F8FAFC',
    borderRadius: 16,
    padding: 10,
    borderWidth: 1,
    borderColor: '#F1F5F9',
    alignItems: 'center',
  },
  heroIconCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 4,
  },
  heroMetricLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#64748B',
    textTransform: 'uppercase',
  },
  heroMetricValue: {
    fontSize: 14,
    fontWeight: '800',
    color: '#0F172A',
    marginTop: 2,
  },
  heroMetricSub: {
    fontSize: 10,
    color: '#94A3B8',
    marginTop: 2,
  },
  filtersRow: {
    flexDirection: 'row',
    gap: 6,
    flexWrap: 'wrap',
  },
  filterPill: {
    borderRadius: 20,
    paddingHorizontal: 12,
  },
  filterPillActive: {
    backgroundColor: '#0284C7',
    borderColor: '#0284C7',
  },
  listContainer: {
    gap: 10,
    paddingBottom: 8,
  },
  loadingBox: {
    padding: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyBox: {
    padding: 28,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F8FAFC',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderStyle: 'dashed',
    gap: 6,
  },
  emptyIconCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#E0F2FE',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0F172A',
  },
  emptyText: {
    fontSize: 13,
    color: '#64748B',
    textAlign: 'center',
  },
  emptySubtext: {
    fontSize: 12,
    color: '#94A3B8',
    textAlign: 'center',
    marginTop: 4,
    lineHeight: 18,
  },
  errorBox: {
    padding: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FEF2F2',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#FECACA',
    gap: 8,
  },
  errorTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#991B1B',
    textAlign: 'center',
  },
  errorText: {
    fontSize: 13,
    color: '#7F1D1D',
    textAlign: 'center',
    lineHeight: 18,
  },
  itemCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 14,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.03,
    shadowRadius: 4,
    elevation: 1,
  },
  itemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  metricIconBox: {
    width: 44,
    height: 44,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  itemMain: {
    flex: 1,
    gap: 2,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  itemTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#1E293B',
  },
  provenanceBadge: {
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 4,
  },
  provenanceBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#1D4ED8',
  },
  itemValue: {
    fontSize: 17,
    fontWeight: '800',
    color: '#0284C7',
  },
  itemUnit: {
    fontSize: 13,
    fontWeight: '600',
    color: '#64748B',
  },
  itemDate: {
    fontSize: 12,
    color: '#64748B',
  },
  itemRight: {
    marginLeft: 8,
  },
  detailBtn: {
    paddingHorizontal: 8,
  },
  newBtn: {
    marginTop: 8,
    borderRadius: 16,
    backgroundColor: '#0284C7',
    minHeight: 48,
  },
});
