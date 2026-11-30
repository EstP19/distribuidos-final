import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Card, CardContent } from '../../ui/card';
import { Text } from '../../ui/text';

export interface NutritionSourcesScreenProps {
  countryOfCare?: 'CO' | 'US';
  packageVersion?: string;
  effectiveDate?: string;
}

export function NutritionSourcesScreen({
  countryOfCare = 'CO',
  packageVersion = 'v2026.1-approved',
  effectiveDate = '2026-01-01',
}: NutritionSourcesScreenProps): React.JSX.Element {
  return (
    <ScrollView style={styles.container} testID="nutrition-sources-screen">
      <View style={styles.header}>
        <Text style={styles.title}>Fuentes y Validez Institucional</Text>
        <Text style={styles.subtitle}>
          Trazabilidad y sustento de las guías educativas de alimentación infantil presentadas en Creciendo.
        </Text>
      </View>

      <Card style={styles.card} testID="validity-info-card">
        <CardContent style={styles.cardContent}>
          <Text style={styles.cardHeading}>Paquete de Contenido Activo</Text>
          <Text style={styles.infoRow}>
            • <Text style={styles.bold}>País / Jurisdicción:</Text> {countryOfCare === 'CO' ? 'Colombia (CO)' : 'Estados Unidos (US)'}
          </Text>
          <Text style={styles.infoRow}>
            • <Text style={styles.bold}>Versión de Paquete:</Text> {packageVersion}
          </Text>
          <Text style={styles.infoRow}>
            • <Text style={styles.bold}>Fecha de Vigencia:</Text> {effectiveDate}
          </Text>
          <Text style={styles.infoRow}>
            • <Text style={styles.bold}>Estado de Aprobación:</Text> Aprobado por Comité Clínico Pediátrico
          </Text>
        </CardContent>
      </Card>

      <Card style={styles.card} testID="sources-list-card">
        <CardContent style={styles.cardContent}>
          <Text style={styles.cardHeading}>Fuentes Oficiales Consultadas</Text>

          <View style={styles.sourceItem}>
            <Text style={styles.sourceName}>1. Organización Mundial de la Salud (OMS)</Text>
            <Text style={styles.sourceDesc}>
              Guías sobre alimentación del lactante y del niño pequeño (Infant and Young Child Feeding Guidelines).
            </Text>
          </View>

          <View style={styles.sourceItem}>
            <Text style={styles.sourceName}>
              2. {countryOfCare === 'CO' ? 'ICBF & MinSalud Colombia' : 'USDA & AAP (American Academy of Pediatrics)'}
            </Text>
            <Text style={styles.sourceDesc}>
              {countryOfCare === 'CO'
                ? 'Guías Alimentarias Basadas en Alimentos para la Población Colombiana (GABA).'
                : 'Dietary Guidelines for Americans 2020-2025 & AAP Pediatric Nutrition Handbook.'}
            </Text>
          </View>

          <View style={styles.sourceItem}>
            <Text style={styles.sourceName}>3. Sociedad Pediátrica de Referencia</Text>
            <Text style={styles.sourceDesc}>
              Recomendaciones sobre introducción oportuna de alérgenos y prevención de atragantamiento.
            </Text>
          </View>
        </CardContent>
      </Card>

      <View style={styles.disclaimerBox}>
        <Text style={styles.disclaimerText}>
          Aviso de Responsabilidad: Creciendo organiza y presenta información oficial de carácter educacional. Toda duda sobre la dieta, crecimiento o intolerancias de su hijo debe ser evaluada por su pediatra tratante.
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
    padding: 16,
  },
  header: {
    marginBottom: 16,
    gap: 4,
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    color: '#0F172A',
  },
  subtitle: {
    fontSize: 13,
    color: '#475569',
    lineHeight: 18,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderColor: '#E2E8F0',
    borderWidth: 1,
    borderRadius: 12,
    marginBottom: 16,
  },
  cardContent: {
    padding: 16,
    gap: 8,
  },
  cardHeading: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1E293B',
    marginBottom: 4,
  },
  bold: {
    fontWeight: '700',
    color: '#0F172A',
  },
  infoRow: {
    fontSize: 13,
    color: '#334155',
    lineHeight: 18,
  },
  sourceItem: {
    gap: 2,
    marginTop: 4,
  },
  sourceName: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0F172A',
  },
  sourceDesc: {
    fontSize: 12,
    color: '#475569',
    lineHeight: 16,
  },
  disclaimerBox: {
    backgroundColor: '#F1F5F9',
    borderColor: '#CBD5E1',
    borderWidth: 1,
    borderRadius: 10,
    padding: 12,
    marginBottom: 24,
  },
  disclaimerText: {
    fontSize: 11,
    color: '#475569',
    lineHeight: 15,
  },
});
