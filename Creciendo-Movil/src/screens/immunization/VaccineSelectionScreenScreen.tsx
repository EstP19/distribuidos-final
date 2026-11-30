import React, { useState } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';
import { Card, CardContent } from '../../ui/card';
import { Input } from '../../ui/input';
import { Text } from '../../ui/text';

export interface VaccineSelectionCandidate {
  vaccineCode: string;
  vaccineName: string;
  doseNumber: number;
  targetAgeMonths: number;
  doseId?: string;
  isApplied?: boolean;
  appliedDate?: string;
}

export interface VaccineSelectionScreenScreenProps {
  candidates?: VaccineSelectionCandidate[];
  onSelectCandidate?: (candidate: VaccineSelectionCandidate) => void;
}

const defaultCandidates: VaccineSelectionCandidate[] = [
  { vaccineCode: 'BCG', vaccineName: 'BCG (Tuberculosis)', doseNumber: 1, targetAgeMonths: 0 },
  { vaccineCode: 'HEPATITIS_B', vaccineName: 'Hepatitis B Recién Nacido', doseNumber: 1, targetAgeMonths: 0 },
  { vaccineCode: 'PENTA', vaccineName: 'Pentavalente (DPT-HB-Hib)', doseNumber: 1, targetAgeMonths: 2 },
  { vaccineCode: 'PENTA', vaccineName: 'Pentavalente (DPT-HB-Hib)', doseNumber: 2, targetAgeMonths: 4 },
  { vaccineCode: 'PENTA', vaccineName: 'Pentavalente (DPT-HB-Hib)', doseNumber: 3, targetAgeMonths: 6 },
  { vaccineCode: 'ROTAVIRUS', vaccineName: 'Rotavirus', doseNumber: 1, targetAgeMonths: 2 },
  { vaccineCode: 'NEUMOCOCO', vaccineName: 'Neumococo Conjugada', doseNumber: 1, targetAgeMonths: 2 },
  { vaccineCode: 'SRP', vaccineName: 'Triple Viral (SRP)', doseNumber: 1, targetAgeMonths: 12 },
];

export function VaccineSelectionScreenScreen({
  candidates = defaultCandidates,
  onSelectCandidate,
}: VaccineSelectionScreenScreenProps): React.JSX.Element {
  const [searchQuery, setSearchQuery] = useState('');

  const filteredCandidates = candidates.filter(
    (c) =>
      c.vaccineName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.vaccineCode.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <View style={styles.container} testID="vaccine-selection-screen">
      <FlatList
        data={filteredCandidates}
        keyExtractor={(item, idx) => `${item.vaccineCode}_${item.doseNumber}_${idx}`}
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={
          <View style={styles.headerContainer}>
            <Text style={styles.title} testID="vaccine-selection-title">
              Seleccionar Vacuna y Dosis
            </Text>
            <Text style={styles.subtitle}>
              Elige la vacuna que deseas registrar para la historia clínica del niño(a).
            </Text>

            <Input
              testID="search-vaccine-input"
              label="Buscar vacuna"
              placeholder="Ej: Pentavalente, BCG, SRP..."
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
          </View>
        }
        renderItem={({ item }) => {
          const isApplied = Boolean(item.isApplied);
          return (
            <Card
              style={[styles.candidateCard, isApplied && styles.candidateCardApplied]}
              testID={`candidate-card-${item.vaccineCode}-${item.doseNumber}`}
              onPress={() => {
                if (isApplied) return;
                onSelectCandidate && onSelectCandidate(item);
              }}
            >
              <CardContent style={styles.cardContent}>
                <View style={styles.titleRow}>
                  <Text style={[styles.vaccineTitle, isApplied && styles.vaccineTitleApplied]}>
                    {item.vaccineName}
                  </Text>
                  {isApplied && (
                    <View style={styles.appliedBadge}>
                      <Text style={styles.appliedBadgeText}>
                        ✓ Ya registrada en expediente {item.appliedDate ? `(${item.appliedDate})` : ''}
                      </Text>
                    </View>
                  )}
                </View>
                <View style={styles.metaRow}>
                  <Text style={styles.metaBadge}>Dosis {item.doseNumber}</Text>
                  <Text style={styles.targetAgeText}>Edad objetivo: {item.targetAgeMonths} meses</Text>
                  {isApplied && (
                    <Text style={styles.alreadyAppliedNotice}>Bloqueada para evitar duplicación</Text>
                  )}
                </View>
              </CardContent>
            </Card>
          );
        }}
        ListEmptyComponent={
          <View style={styles.emptyContainer} testID="empty-search-state">
            <Text style={styles.emptyText}>
              No se encontraron vacunas que coincidan con la búsqueda.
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
    gap: 8,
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
  candidateCard: {
    backgroundColor: '#F8FAFC',
    borderColor: '#E2E8F0',
  },
  candidateCardApplied: {
    backgroundColor: '#F0FDF4',
    borderColor: '#86EFAC',
    borderWidth: 1,
    opacity: 0.88,
  },
  cardContent: {
    padding: 14,
    gap: 8,
  },
  titleRow: {
    gap: 4,
  },
  vaccineTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#0F172A',
  },
  vaccineTitleApplied: {
    color: '#166534',
  },
  appliedBadge: {
    alignSelf: 'flex-start',
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
    marginTop: 2,
  },
  appliedBadgeText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#15803D',
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flexWrap: 'wrap',
  },
  metaBadge: {
    fontSize: 11,
    fontWeight: '800',
    color: '#0284C7',
    backgroundColor: '#E0F2FE',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  targetAgeText: {
    fontSize: 12,
    color: '#64748B',
  },
  alreadyAppliedNotice: {
    fontSize: 11,
    color: '#16A34A',
    fontWeight: '600',
  },
  emptyContainer: {
    padding: 24,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 13,
    color: '#64748B',
  },
});
