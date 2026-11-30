import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Button } from '../../../ui/button';
import { Card, CardContent } from '../../../ui/card';
import { Text } from '../../../ui/text';

export interface Ead3BoundaryScreenProps {
  onBack?: () => void;
}

export function Ead3BoundaryScreen({ onBack }: Ead3BoundaryScreenProps): React.JSX.Element {
  return (
    <ScrollView style={styles.container} testID="ead3-boundary-screen">
      <Card style={styles.card}>
        <CardContent style={styles.cardContent}>
          <Text style={styles.title}>Límite Clínico EAD-3</Text>
          <Text style={styles.subtitle}>
            Información sobre la Escala Abreviada de Desarrollo (EAD-3) y el alcance de esta aplicación.
          </Text>

          <View style={styles.sectionBox}>
            <Text style={styles.sectionHeader}>¿Qué es la escala EAD-3?</Text>
            <Text style={styles.sectionBody}>
              La Escala Abreviada de Desarrollo 3 (EAD-3) es un instrumento de tamiz clínico normado en Colombia, diseñado exclusivamente para ser administrado en persona por profesionales de la salud capacitados (pediatras, médicos generales, enfermeros).
            </Text>
          </View>

          <View style={styles.sectionBox}>
            <Text style={styles.sectionHeader}>Invariante de Seguridad en Creciendo:</Text>
            <Text style={styles.sectionBody}>
              1. Creciendo NO califica, no autoevalúa ni genera resultados de la escala EAD-3.{'\n'}
              2. Las observaciones del guardián registradas en esta app son notas personales y jamás se convierten automáticamente en datos de tamizaje o diagnósticos.{'\n'}
              3. Ningún modelo ni algoritmo de esta aplicación determina si existe o no un retraso en el desarrollo.
            </Text>
          </View>

          <View style={styles.recommendationBox}>
            <Text style={styles.recommendationText}>
              💡 Recomendación: Si desea una evaluación formal del desarrollo de su hijo según la EAD-3, solicite un chequeo de Crecimiento y Desarrollo con su pediatra o centro de salud.
            </Text>
          </View>

          {onBack ? (
            <Button testID="back-btn" style={styles.backBtn} onPress={onBack}>
              Entendido / Volver
            </Button>
          ) : null}
        </CardContent>
      </Card>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
    padding: 16,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderColor: '#E5E7EB',
    borderWidth: 1,
    borderRadius: 12,
  },
  cardContent: {
    padding: 16,
    gap: 14,
  },
  title: {
    fontSize: 20,
    fontWeight: '800',
    color: '#111827',
  },
  subtitle: {
    fontSize: 13,
    color: '#6B7280',
    lineHeight: 18,
  },
  sectionBox: {
    backgroundColor: '#F3F4F6',
    borderRadius: 8,
    padding: 12,
    gap: 6,
  },
  sectionHeader: {
    fontSize: 14,
    fontWeight: '700',
    color: '#1F2937',
  },
  sectionBody: {
    fontSize: 13,
    color: '#4B5563',
    lineHeight: 18,
  },
  recommendationBox: {
    backgroundColor: '#EFF6FF',
    borderColor: '#BFDBFE',
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
  },
  recommendationText: {
    fontSize: 12,
    color: '#1E40AF',
    lineHeight: 17,
  },
  backBtn: {
    marginTop: 8,
  },
});
