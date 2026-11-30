import React, { useMemo, useCallback, useState } from 'react';
import {
  FlatList,
  ListRenderItemInfo,
  RefreshControl,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { Button } from '../../ui/button';
import { Card, CardContent } from '../../ui/card';
import { Text } from '../../ui/text';
import { useCreciendoTheme } from '../../ui/semantic-theme';
import { ImmunizationScheduleSummary, VaccineDoseStatus } from '../../modules/immunization/immunization-contracts';
import { ImmunizationStatusMapping } from '../../modules/immunization/presentation/ImmunizationStatusMapping';

export interface ImmunizationOverviewScreenScreenProps {
  summary?: ImmunizationScheduleSummary;
  isLoading?: boolean;
  onNavigateToAddDose?: () => void;
  onNavigateToTimeline?: () => void;
  onQuickApplyDose?: (dose: VaccineDoseStatus) => void;
  onRefresh?: () => void;
  onBack?: () => void;
}

export function ImmunizationOverviewScreenScreen({
  summary,
  isLoading = false,
  onNavigateToAddDose,
  onNavigateToTimeline,
  onQuickApplyDose,
  onRefresh,
  onBack,
}: ImmunizationOverviewScreenScreenProps): React.JSX.Element {
  const theme = useCreciendoTheme();
  const [activeFilter, setActiveFilter] = useState<'ALL' | 'PENDING' | 'APPLIED'>('ALL');
  const doses = useMemo(() => summary?.doses || [], [summary?.doses]);

  const jurisdictionLabel = useMemo(() => {
    switch (summary?.packageInfo.jurisdiction) {
      case 'CO_PAI':
        return 'Colombia PAI (Programa Ampliado de Inmunizaciones)';
      case 'US_ACIP':
        return 'Estados Unidos ACIP (CDC)';
      default:
        return 'Esquema de Vacunación Oficial';
    }
  }, [summary?.packageInfo.jurisdiction]);

  const { appliedCount, totalCount } = useMemo(() => {
    let applied = 0;
    for (let i = 0; i < doses.length; i++) {
      if (doses[i].statusCode === 'APPLIED') applied++;
    }
    return { appliedCount: applied, totalCount: doses.length };
  }, [doses]);

  const filteredDoses = useMemo(() => {
    if (activeFilter === 'APPLIED') return doses.filter((d) => d.statusCode === 'APPLIED');
    if (activeFilter === 'PENDING') return doses.filter((d) => d.statusCode !== 'APPLIED');
    return doses;
  }, [doses, activeFilter]);

  const keyExtractor = useCallback((item: VaccineDoseStatus) => item.id, []);

  const renderItem = useCallback(
    ({ item }: ListRenderItemInfo<VaccineDoseStatus>) => (
      <View style={styles.doseItemWrapper}>
        <ImmunizationStatusMapping doseStatus={item} />
        {item.statusCode !== 'APPLIED' && item.statusCode!=='NEEDS_REVIEW' && onQuickApplyDose && (
          <TouchableOpacity
            style={styles.quickApplyBtn}
            onPress={() => onQuickApplyDose(item)}
            activeOpacity={0.7}
            accessibilityRole="button"
            accessibilityLabel={`Marcar ${item.vaccineName} como aplicada`}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <Feather name="check" size={14} color="#15803D" />
              <Text style={styles.quickApplyBtnText}>Marcar como aplicada hoy</Text>
            </View>
          </TouchableOpacity>
        )}
      </View>
    ),
    [onQuickApplyDose]
  );

  const listHeader = useMemo(
    () => (
      <View style={styles.headerContainer}>
        {onBack && (
          <TouchableOpacity onPress={onBack} style={styles.backButton}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <Feather name="arrow-left" size={16} color={theme.actionPrimary} />
              <Text style={[styles.backButtonText, { color: theme.actionPrimary }]}>Volver al inicio</Text>
            </View>
          </TouchableOpacity>
        )}

        <Text style={[styles.title, { color: theme.textPrimary }]} testID="immunization-overview-title">
          Esquema de Vacunación
        </Text>
        <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
          Lleva el control claro de las dosis aplicadas y pendientes sin perder de vista los calendarios oficiales.
        </Text>

        <Card style={styles.summaryCard} testID="package-info-card">
          <CardContent style={styles.packageCardContent}>
            <View style={styles.bannerHeader}>
              <Text style={styles.bannerTitle}>Carnet de Vacunación</Text>
              <View style={styles.jurisdictionBadge}>
                <Text style={styles.jurisdictionBadgeText} testID="jurisdiction-text">
                  Jurisdicción: {jurisdictionLabel}
                </Text>
              </View>
            </View>

            {summary?.packageInfo && (
              <Text style={styles.versionText}>
                Versión {summary.packageInfo.packageVersion} (Vigente: {summary.packageInfo.effectiveDate})
              </Text>
            )}

            <View style={styles.progressSection}>
              <View style={styles.progressRow}>
                <Text style={styles.progressLabel}>PROGRESO GENERAL</Text>
                <Text style={styles.progressText}>
                  {totalCount > 0 ? Math.round((appliedCount / totalCount) * 100) : 0}% ({appliedCount} de {totalCount})
                </Text>
              </View>
              <View style={styles.progressBarBackground}>
                <View
                  style={[
                    styles.progressBarFill,
                    {
                      width: totalCount > 0 ? `${Math.min(100, Math.round((appliedCount / totalCount) * 100))}%` : '0%',
                    },
                  ]}
                />
              </View>
            </View>
          </CardContent>
        </Card>

        <View style={styles.actionRow}>
          <Button
            testID="add-dose-btn"
            size="sm"
            style={styles.addDoseBtn}
            onPress={onNavigateToAddDose}
          >
            + Registrar Dosis
          </Button>

          {onNavigateToTimeline && (
            <Button
              testID="timeline-view-btn"
              variant="outline"
              size="sm"
              style={styles.timelineBtn}
              onPress={onNavigateToTimeline}
            >
              Línea de Tiempo
            </Button>
          )}
        </View>

        {/* Filtros rápidos estilo chips */}
        <View style={styles.filterRow}>
          <TouchableOpacity
            style={[styles.filterChip, activeFilter === 'ALL' && styles.filterChipActive]}
            onPress={() => setActiveFilter('ALL')}
          >
            <Text style={[styles.filterChipText, activeFilter === 'ALL' && styles.filterChipTextActive]}>
              Todas ({totalCount})
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.filterChip, activeFilter === 'PENDING' && styles.filterChipActive]}
            onPress={() => setActiveFilter('PENDING')}
          >
            <Text style={[styles.filterChipText, activeFilter === 'PENDING' && styles.filterChipTextActive]}>
              Por aplicar ({Math.max(0, totalCount - appliedCount)})
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.filterChip, activeFilter === 'APPLIED' && styles.filterChipActive]}
            onPress={() => setActiveFilter('APPLIED')}
          >
            <Text style={[styles.filterChipText, activeFilter === 'APPLIED' && styles.filterChipTextActive]}>
              Aplicadas ({appliedCount})
            </Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.sectionHeader}>Dosis del Esquema</Text>
      </View>
    ),
    [
      summary,
      jurisdictionLabel,
      appliedCount,
      totalCount,
      activeFilter,
      onNavigateToAddDose,
      onNavigateToTimeline,
      onBack,
    ]
  );

  if (isLoading && doses.length === 0) {
    return (
      <View style={styles.centerContainer} testID="immunization-loading-state">
        <Text style={styles.loadingText}>Cargando esquema de vacunación...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container} testID="immunization-overview-screen">
      <FlatList
        data={filteredDoses}
        keyExtractor={keyExtractor}
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={listHeader}
        renderItem={renderItem}
        initialNumToRender={10}
        maxToRenderPerBatch={10}
        windowSize={5}
        removeClippedSubviews
        refreshControl={
          onRefresh ? <RefreshControl refreshing={Boolean(isLoading)} onRefresh={onRefresh} /> : undefined
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer} testID="empty-doses-state">
            <Text style={styles.emptyText}>
              {activeFilter === 'APPLIED'
                ? 'Aún no se han registrado dosis aplicadas.'
                : 'No hay dosis en esta sección.'}
            </Text>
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
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  loadingText: {
    fontSize: 14,
    color: '#64748B',
  },
  listContent: {
    padding: 16,
    gap: 12,
  },
  headerContainer: {
    gap: 12,
    marginBottom: 8,
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    color: '#0F172A',
  },
  subtitle: {
    fontSize: 13,
    color: '#64748B',
    lineHeight: 18,
  },
  summaryCard: {
    backgroundColor: '#0284C7',
    borderRadius: 20,
    borderWidth: 0,
    padding: 16,
    shadowColor: '#0284C7',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 10,
    elevation: 4,
  },
  packageCardContent: {
    gap: 10,
  },
  bannerHeader: {
    gap: 6,
  },
  bannerTitle: {
    fontSize: 20,
    fontWeight: '900',
    color: '#FFFFFF',
  },
  jurisdictionBadge: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 12,
  },
  jurisdictionBadgeText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 0.5,
  },
  versionText: {
    fontSize: 11,
    color: '#E0F2FE',
  },
  progressSection: {
    marginTop: 4,
    gap: 6,
  },
  progressRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  progressLabel: {
    fontSize: 11,
    fontWeight: '800',
    color: '#BAE6FD',
    letterSpacing: 0.5,
  },
  progressText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  progressBarBackground: {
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
  actionRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 4,
  },
  addDoseBtn: {
    flex: 1,
    borderRadius: 14,
    backgroundColor: '#0284C7',
  },
  timelineBtn: {
    flex: 1,
    borderRadius: 14,
    borderColor: '#CBD5E1',
    backgroundColor: '#FFFFFF',
  },
  sectionHeader: {
    fontSize: 17,
    fontWeight: '800',
    color: '#0F172A',
    marginTop: 12,
  },
  backButton: {
    paddingVertical: 6,
    alignSelf: 'flex-start',
  },
  backButtonText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0284C7',
  },
  filterRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 6,
  },
  filterChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: '#F1F5F9',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  filterChipActive: {
    backgroundColor: '#E0F2FE',
    borderColor: '#0284C7',
  },
  filterChipText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#64748B',
  },
  filterChipTextActive: {
    color: '#0369A1',
  },
  doseItemWrapper: {
    gap: 6,
  },
  quickApplyBtn: {
    backgroundColor: '#F0FDF4',
    borderWidth: 1,
    borderColor: '#86EFAC',
    borderRadius: 12,
    paddingVertical: 8,
    paddingHorizontal: 12,
    alignItems: 'center',
    marginHorizontal: 4,
  },
  quickApplyBtnText: {
    color: '#15803D',
    fontSize: 12,
    fontWeight: '700',
  },
  emptyContainer: {
    padding: 32,
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  emptyText: {
    fontSize: 13,
    color: '#64748B',
    textAlign: 'center',
  },
});

