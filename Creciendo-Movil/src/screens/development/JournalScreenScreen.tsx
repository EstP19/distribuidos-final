import React, { useState } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';
import { DevelopmentDomain, DevelopmentObservation } from '../../modules/development/development-contracts';
import { Button } from '../../ui/button';
import { Card, CardContent } from '../../ui/card';
import { Text } from '../../ui/text';

export interface JournalScreenScreenProps {
  observations: DevelopmentObservation[];
  onNewObservation?: () => void;
  onSelectObservation?: (id: string) => void;
}

export function JournalScreenScreen({
  observations,
  onNewObservation,
  onSelectObservation,
}: JournalScreenScreenProps): React.JSX.Element {
  const [selectedDomain, setSelectedDomain] = useState<DevelopmentDomain | 'ALL'>('ALL');

  const filteredObservations =
    selectedDomain === 'ALL'
      ? observations
      : observations.filter((obs) => obs.domain === selectedDomain);

  const getDomainLabel = (domain: DevelopmentDomain): string => {
    switch (domain) {
      case 'GROSS_MOTOR':
        return 'Motor Grueso';
      case 'FINE_MOTOR':
        return 'Motor Fino';
      case 'LANGUAGE_COMMUNICATION':
        return 'Lenguaje y Comunicación';
      case 'SOCIO_EMOTIONAL':
        return 'Socioemocional';
      case 'COGNITIVE':
        return 'Cognitivo';
    }
  };

  const renderItem = ({ item }: { item: DevelopmentObservation }) => (
    <Card
      style={styles.obsCard}
      testID={`observation-card-${item.id}`}
      onPress={() => onSelectObservation?.(item.id)}
    >
      <CardContent style={styles.obsContent}>
        <View style={styles.cardHeader}>
          <Text style={styles.domainBadge}>{getDomainLabel(item.domain)}</Text>
          <Text style={styles.dateText}>{item.observedAt.split('T')[0]}</Text>
        </View>
        <Text style={styles.titleText}>{item.title}</Text>
        <Text style={styles.descriptionText} numberOfLines={2}>
          {item.description}
        </Text>
      </CardContent>
    </Card>
  );

  return (
    <View style={styles.container} testID="journal-screen">
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Diario de Desarrollo</Text>
        <Text style={styles.headerSubtitle}>
          Registro continuo de observaciones de hitos y logros del niño.
        </Text>
        {onNewObservation ? (
          <Button
            testID="new-observation-btn"
            style={styles.newBtn}
            onPress={onNewObservation}
          >
            + Nueva Observación
          </Button>
        ) : null}
      </View>

      <View style={styles.disclaimerBox}>
        <Text style={styles.disclaimerText}>
          Aviso Clínico: Las observaciones del guardián son registros observacionales y educativos. Jamás constituyen un diagnóstico médico o resultado de escala EAD-3.
        </Text>
      </View>

      {observations.length === 0 ? (
        <Card style={styles.emptyCard} testID="journal-empty">
          <CardContent style={styles.emptyContent}>
            <Text style={styles.emptyTitle}>Sin observaciones registradas</Text>
            <Text style={styles.emptySubtitle}>
              Comience a documentar los progresos diarios del desarrollo de su hijo.
            </Text>
          </CardContent>
        </Card>
      ) : (
        <FlatList
          data={filteredObservations}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          contentContainerStyle={styles.listContent}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
    padding: 16,
  },
  header: {
    marginBottom: 12,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: '#111827',
  },
  headerSubtitle: {
    fontSize: 13,
    color: '#4B5563',
    marginVertical: 4,
  },
  newBtn: {
    marginTop: 8,
  },
  disclaimerBox: {
    backgroundColor: '#EFF6FF',
    borderColor: '#BFDBFE',
    borderWidth: 1,
    borderRadius: 8,
    padding: 10,
    marginBottom: 14,
  },
  disclaimerText: {
    fontSize: 11,
    color: '#1E40AF',
    lineHeight: 15,
  },
  emptyCard: {
    backgroundColor: '#FFFFFF',
    borderColor: '#E5E7EB',
    borderWidth: 1,
    borderRadius: 12,
  },
  emptyContent: {
    padding: 24,
    alignItems: 'center',
    gap: 8,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#374151',
  },
  emptySubtitle: {
    fontSize: 13,
    color: '#6B7280',
    textAlign: 'center',
  },
  listContent: {
    gap: 12,
  },
  obsCard: {
    backgroundColor: '#FFFFFF',
    borderColor: '#E5E7EB',
    borderWidth: 1,
    borderRadius: 10,
  },
  obsContent: {
    padding: 14,
    gap: 6,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  domainBadge: {
    fontSize: 11,
    fontWeight: '800',
    color: '#0284C7',
    textTransform: 'uppercase',
  },
  dateText: {
    fontSize: 12,
    color: '#9CA3AF',
  },
  titleText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#111827',
  },
  descriptionText: {
    fontSize: 13,
    color: '#4B5563',
    lineHeight: 18,
  },
});
