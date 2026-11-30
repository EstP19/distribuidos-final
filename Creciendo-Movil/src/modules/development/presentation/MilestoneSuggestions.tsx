import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Card, CardContent } from '../../../ui/card';
import { Text } from '../../../ui/text';
import { MilestoneSuggestion } from '../development-contracts';

export interface MilestoneSuggestionsProps {
  suggestions: MilestoneSuggestion[];
  onSelectSuggestion?: (code: string) => void;
}

export function MilestoneSuggestions({
  suggestions,
  onSelectSuggestion,
}: MilestoneSuggestionsProps): React.JSX.Element {
  if (suggestions.length === 0) {
    return (
      <Card style={styles.card} testID="milestone-suggestions-empty">
        <CardContent style={styles.cardContent}>
          <Text style={styles.emptyTitle}>Sin sugerencias educativas de hitos</Text>
          <Text style={styles.emptySubtitle}>
            No hay hitos sugeridos por el paquete clínico para la edad actual.
          </Text>
        </CardContent>
      </Card>
    );
  }

  return (
    <View style={styles.container} testID="milestone-suggestions">
      <Text style={styles.sectionTitle}>Hitos Educativos Sugeridos</Text>

      {suggestions.map((item) => (
        <Card
          key={item.code}
          style={styles.suggestionCard}
          testID={`milestone-card-${item.code}`}
          onPress={() => onSelectSuggestion?.(item.code)}
        >
          <CardContent style={styles.suggestionContent}>
            <View style={styles.headerRow}>
              <Text style={styles.domainTag}>{item.domain}</Text>
              <Text style={styles.versionTag}>Versión: {item.sourceVersion}</Text>
            </View>

            <Text style={styles.itemTitle}>{item.title}</Text>
            <Text style={styles.itemDescription}>{item.description}</Text>

            <View style={styles.guidanceBox}>
              <Text style={styles.guidanceText}>💡 Orientación: {item.guidanceText}</Text>
            </View>
          </CardContent>
        </Card>
      ))}

      <View style={styles.safetyBox}>
        <Text style={styles.safetyText}>
          Aviso Clínico: Los hitos sugeridos son orientaciones de estímulo y desarrollo de carácter puramente educativo. Jamás constituyen puntajes de desarrollo, calificaciones de cumplimiento o diagnósticos de retraso.
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 12,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderColor: '#E5E7EB',
    borderWidth: 1,
    borderRadius: 10,
  },
  cardContent: {
    padding: 16,
    gap: 6,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#111827',
  },
  emptyTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#374151',
  },
  emptySubtitle: {
    fontSize: 12,
    color: '#6B7280',
  },
  suggestionCard: {
    backgroundColor: '#FFFFFF',
    borderColor: '#E5E7EB',
    borderWidth: 1,
    borderRadius: 10,
  },
  suggestionContent: {
    padding: 14,
    gap: 8,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  domainTag: {
    fontSize: 11,
    fontWeight: '800',
    color: '#0284C7',
  },
  versionTag: {
    fontSize: 11,
    color: '#9CA3AF',
  },
  itemTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#111827',
  },
  itemDescription: {
    fontSize: 13,
    color: '#4B5563',
    lineHeight: 18,
  },
  guidanceBox: {
    backgroundColor: '#F0F9FF',
    borderColor: '#BAE6FD',
    borderWidth: 1,
    borderRadius: 6,
    padding: 8,
  },
  guidanceText: {
    fontSize: 12,
    color: '#0369A1',
    lineHeight: 16,
  },
  safetyBox: {
    backgroundColor: '#EFF6FF',
    borderColor: '#BFDBFE',
    borderWidth: 1,
    borderRadius: 8,
    padding: 10,
  },
  safetyText: {
    fontSize: 11,
    color: '#1E40AF',
    lineHeight: 15,
  },
});
