import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Card, CardContent } from '../../ui/card';
import { Text } from '../../ui/text';
import { VaccineDoseStatus } from '../../modules/immunization/immunization-contracts';
import { ImmunizationStatusMapping } from '../../modules/immunization/presentation/ImmunizationStatusMapping';

export interface VaccineDetailScreenScreenProps {
  doseStatus?: VaccineDoseStatus;
  educationalCopy?: string;
}

export function VaccineDetailScreenScreen({
  doseStatus,
  educationalCopy = 'Las vacunas protegen a los niños contra enfermedades graves durante la infancia. El esquema oficial establece la edad recomendada para maximizar la protección.',
}: VaccineDetailScreenScreenProps): React.JSX.Element {
  if (!doseStatus) {
    return (
      <View style={styles.centerContainer} testID="vaccine-detail-empty">
        <Text style={styles.emptyText}>No se encontró la información de la vacuna seleccionada.</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title} testID="vaccine-detail-title">
        Detalle de Vacuna
      </Text>

      <ImmunizationStatusMapping doseStatus={doseStatus} />

      <Card style={styles.infoCard} testID="educational-info-card">
        <CardContent style={styles.cardContent}>
          <Text style={styles.sectionTitle}>Información Educativa de la Dosis</Text>
          <Text style={styles.bodyText}>{educationalCopy}</Text>
          <Text style={styles.disclaimerText}>
            Esta información es de carácter educativo y orientativo. Para dudas sobre contraindicaciones específicas o efectos secundarios, consulte siempre a su pediatra.
          </Text>
        </CardContent>
      </Card>
    </ScrollView>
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
    backgroundColor: '#F8FAFC',
  },
  emptyText: {
    fontSize: 14,
    color: '#64748B',
  },
  content: {
    padding: 16,
    gap: 16,
    paddingBottom: 32,
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    color: '#0F172A',
  },
  infoCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 16,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.03,
    shadowRadius: 4,
    elevation: 1,
  },
  cardContent: {
    gap: 10,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#0F172A',
  },
  bodyText: {
    fontSize: 13,
    color: '#334155',
    lineHeight: 19,
  },
  disclaimerText: {
    fontSize: 11,
    color: '#0284C7',
    lineHeight: 16,
    fontStyle: 'italic',
    marginTop: 4,
    backgroundColor: '#F0F9FF',
    padding: 10,
    borderRadius: 10,
  },
});
