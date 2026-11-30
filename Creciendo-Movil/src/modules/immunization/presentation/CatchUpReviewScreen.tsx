import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Card, CardContent } from '../../../ui/card';
import { Text } from '../../../ui/text';
import { VaccineDoseStatus } from '../immunization-contracts';

export interface CatchUpRecommendation {
  id: string;
  vaccineCode: string;
  vaccineName: string;
  recommendedDoseNumber: number;
  recommendedWindowText: string;
  reasonText: string;
}

export interface CatchUpReviewScreenProps {
  childName?: string;
  recommendations?: CatchUpRecommendation[];
  pendingReviewDoses?: VaccineDoseStatus[];
}

export function CatchUpReviewScreen({
  childName = 'Mateo',
  recommendations = [],
  pendingReviewDoses = [],
}: CatchUpReviewScreenProps): React.JSX.Element {
  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title} testID="catch-up-title">
        Esquema de Nivelación y Revisión
      </Text>
      <Text style={styles.subtitle}>
        Recomendaciones de puesta al día para {childName} emitidas por el servidor.
      </Text>

      <Card style={styles.disclaimerCard} testID="catch-up-disclaimer-card">
        <CardContent style={styles.cardContent}>
          <Text style={styles.disclaimerTitle}>Aviso de Seguridad Clínica</Text>
          <Text style={styles.disclaimerText}>
            Las recomendaciones de nivelación presentadas en esta pantalla son calculadas
            exclusivamente por el servidor de Creciendo IA según los lineamientos de salud pública
            vigentes. La aplicación móvil no genera ni modifica esquemas de vacunación.
          </Text>
        </CardContent>
      </Card>

      {recommendations.length > 0 ? (
        <View style={styles.section} testID="recommendations-section">
          <Text style={styles.sectionTitle}>Vacunas Recomendadas para Nivelación</Text>
          {recommendations.map((item) => (
            <Card key={item.id} style={styles.recCard} testID={`rec-card-${item.id}`}>
              <CardContent style={styles.cardContent}>
                <Text style={styles.recVaccineName}>
                  {item.vaccineName} (Dosis {item.recommendedDoseNumber})
                </Text>
                <Text style={styles.windowText}>Ventana sugerida: {item.recommendedWindowText}</Text>
                <Text style={styles.reasonText}>{item.reasonText}</Text>
              </CardContent>
            </Card>
          ))}
        </View>
      ) : (
        <View style={styles.emptyBox} testID="catch-up-empty">
          <Text style={styles.emptyText}>
            No hay recomendaciones de nivelación pendientes para el esquema actual.
          </Text>
        </View>
      )}

      {pendingReviewDoses.length > 0 ? (
        <View style={styles.section} testID="pending-review-section">
          <Text style={styles.sectionTitle}>Dosis que Requieren Revisión Profesional</Text>
          {pendingReviewDoses.map((dose) => (
            <Card key={dose.id} style={styles.reviewDoseCard} testID={`review-dose-card-${dose.id}`}>
              <CardContent style={styles.cardContent}>
                <Text style={styles.recVaccineName}>
                  {dose.vaccineName} - Dosis {dose.doseNumber}
                </Text>
                <Text style={styles.reasonText}>
                  Estado: {dose.statusCode}. Consulte a su pediatra para validar el esquema.
                </Text>
              </CardContent>
            </Card>
          ))}
        </View>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  content: {
    padding: 16,
    gap: 16,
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
  disclaimerCard: {
    backgroundColor: '#FEF3C7',
    borderColor: '#F59E0B',
    borderWidth: 1,
    padding: 12,
  },
  cardContent: {
    gap: 6,
  },
  disclaimerTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#92400E',
  },
  disclaimerText: {
    fontSize: 12,
    color: '#78350F',
    lineHeight: 17,
  },
  section: {
    gap: 10,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0F172A',
  },
  recCard: {
    padding: 12,
    backgroundColor: '#F8FAFC',
  },
  reviewDoseCard: {
    padding: 12,
    backgroundColor: '#FFF7ED',
    borderColor: '#FDBA74',
    borderWidth: 1,
  },
  recVaccineName: {
    fontSize: 15,
    fontWeight: '700',
    color: '#1E293B',
  },
  windowText: {
    fontSize: 12,
    color: '#2563EB',
    fontWeight: '600',
  },
  reasonText: {
    fontSize: 12,
    color: '#475569',
  },
  emptyBox: {
    padding: 24,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 13,
    color: '#64748B',
  },
});
