import React, { useState } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';
import { Button } from '../../ui/button';
import { Text } from '../../ui/text';
import { ImmunizationScheduleSummary } from '../../modules/immunization/immunization-contracts';
import { ImmunizationStatusMapping } from '../../modules/immunization/presentation/ImmunizationStatusMapping';

export interface ImmunizationTimelineScreenScreenProps {
  summary?: ImmunizationScheduleSummary;
  onNavigateToDoseDetail?: (doseId: string) => void;
}

type FilterOption = 'ALL' | 'APPLIED' | 'PENDING' | 'OVERDUE';

export function ImmunizationTimelineScreenScreen({
  summary,
  onNavigateToDoseDetail,
}: ImmunizationTimelineScreenScreenProps): React.JSX.Element {
  const [filter, setFilter] = useState<FilterOption>('ALL');

  const filteredDoses = (summary?.doses || []).filter((dose) => {
    if (filter === 'ALL') return true;
    if (filter === 'APPLIED') return dose.statusCode === 'APPLIED';
    if (filter === 'PENDING') return dose.statusCode === 'PENDING' || dose.statusCode === 'UPCOMING';
    if (filter === 'OVERDUE') return dose.statusCode === 'OVERDUE';
    return true;
  });

  return (
    <View style={styles.container} testID="immunization-timeline-screen">
      <FlatList
        data={filteredDoses}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={
          <View style={styles.headerContainer}>
            <Text style={styles.title} testID="timeline-title">
              Línea de Tiempo de Vacunación
            </Text>
            <Text style={styles.subtitle}>
              Cronología de dosis organizadas por edad y estado de aplicación.
            </Text>

            <View style={styles.filterBar} testID="timeline-filter-bar">
              <Button
                testID="filter-all-btn"
                variant={filter === 'ALL' ? 'default' : 'outline'}
                size="sm"
                onPress={() => setFilter('ALL')}
              >
                Todas
              </Button>
              <Button
                testID="filter-applied-btn"
                variant={filter === 'APPLIED' ? 'default' : 'outline'}
                size="sm"
                onPress={() => setFilter('APPLIED')}
              >
                Aplicadas
              </Button>
              <Button
                testID="filter-pending-btn"
                variant={filter === 'PENDING' ? 'default' : 'outline'}
                size="sm"
                onPress={() => setFilter('PENDING')}
              >
                Pendientes
              </Button>
              <Button
                testID="filter-overdue-btn"
                variant={filter === 'OVERDUE' ? 'default' : 'outline'}
                size="sm"
                onPress={() => setFilter('OVERDUE')}
              >
                Atrasadas
              </Button>
            </View>
          </View>
        }
        renderItem={({ item }) => (
          <View key={item.id} testID={`timeline-item-${item.id}`}>
            <ImmunizationStatusMapping doseStatus={item} />
          </View>
        )}
        ListEmptyComponent={
          <View style={styles.emptyContainer} testID="empty-timeline-state">
            <Text style={styles.emptyText}>
              No se encontraron dosis en la línea de tiempo para este filtro.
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
    backgroundColor: '#FFFFFF',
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
  filterBar: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginVertical: 4,
  },
  emptyContainer: {
    padding: 24,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 13,
    color: '#64748B',
    textAlign: 'center',
  },
});
