import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Card, CardContent } from '../../ui/card';
import { Text } from '../../ui/text';

export interface TraditionalFeedingScreenScreenProps {
  countryOfCare?: 'CO' | 'US';
}

export function TraditionalFeedingScreenScreen({
  countryOfCare = 'CO',
}: TraditionalFeedingScreenScreenProps): React.JSX.Element {
  return (
    <ScrollView style={styles.container} testID="traditional-feeding-screen">
      <View style={styles.header}>
        <Text style={styles.title}>Método Tradicional (Purés y Cuchara)</Text>
        <Text style={styles.subtitle}>
          Guía paso a paso sobre la introducción de texturas suaves, progresión de consistencias y seguridad en la alimentación con cuchara.
        </Text>
      </View>

      <Card style={styles.card} testID="progression-card">
        <CardContent style={styles.cardContent}>
          <Text style={styles.cardHeading}>1. Progresión Gradual de Texturas</Text>
          <Text style={styles.bullet}>
            • <Text style={styles.bold}>Puré suave (6m):</Text> Homogéneo, sin grumos, consistencia en cuchara.
          </Text>
          <Text style={styles.bullet}>
            • <Text style={styles.bold}>Puré grumoso o majado (7-8m):</Text> Alimentos aplastados con tenedor para estimular la masticación.
          </Text>
          <Text style={styles.bullet}>
            • <Text style={styles.bold}>Trozos suaves o picados (9-11m):</Text> Pequeños cubos blandos que el bebé puede tomar con sus dedos.
          </Text>
        </CardContent>
      </Card>

      <Card style={styles.card} testID="allergen-intro-card">
        <CardContent style={styles.cardContent}>
          <Text style={styles.cardHeading}>2. Introducción de Alérgenos Principales</Text>
          <Text style={styles.paragraph}>
            La evidencia clínica actual recomienda introducir los alérgenos potencialmente comunes (huevo, pescado, maní/cacahuate, lácteos, trigo) desde los 6 meses de forma individual.
          </Text>
          <Text style={styles.bullet}>• Ofrecer 1 nuevo alérgeno a la vez durante 3 días seguidos.</Text>
          <Text style={styles.bullet}>• Observar posibles señales de alergia (erupción en piel, vómito, inflamación).</Text>
          <Text style={styles.bullet}>• Registrar cualquier reacción sospechosa e informar de inmediato al pediatra.</Text>
        </CardContent>
      </Card>

      <Card style={styles.card} testID="portion-guide-card">
        <CardContent style={styles.cardContent}>
          <Text style={styles.cardHeading}>3. Porciones Educativas (No Prescriptivas)</Text>
          <Text style={styles.paragraph}>
            Las porciones son orientativas. El bebé es quien autorregula su apetito; jamás se debe forzar a terminar el plato.
          </Text>
          <Text style={styles.bullet}>• Inicio (6m): 2 a 3 cucharaditas por comida, aumentando gradualmente.</Text>
          <Text style={styles.bullet}>• 7 a 8 meses: 2 a 3 cucharadas soperas principales por plato.</Text>
          <Text style={styles.bullet}>• 9 a 11 meses: 1/2 taza pequeña por plato principal.</Text>
        </CardContent>
      </Card>

      <View style={styles.sourceBox}>
        <Text style={styles.sourceTitle}>Fuente y Lineamiento Oficial:</Text>
        <Text style={styles.sourceText}>
          {countryOfCare === 'CO'
            ? 'Guías Alimentarias Basadas en Alimentos (GABA) - ICBF & Ministerio de Salud de Colombia.'
            : 'USDA Dietary Guidelines for Americans & AAP Infant Nutrition Guidelines.'}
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
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    color: '#0F172A',
  },
  subtitle: {
    fontSize: 13,
    color: '#475569',
    marginTop: 4,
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
  paragraph: {
    fontSize: 13,
    color: '#334155',
    lineHeight: 18,
  },
  bold: {
    fontWeight: '700',
    color: '#0F172A',
  },
  bullet: {
    fontSize: 13,
    color: '#475569',
    lineHeight: 18,
  },
  sourceBox: {
    backgroundColor: '#F1F5F9',
    borderColor: '#CBD5E1',
    borderWidth: 1,
    borderRadius: 10,
    padding: 12,
    marginBottom: 24,
  },
  sourceTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: '#334155',
  },
  sourceText: {
    fontSize: 11,
    color: '#64748B',
    marginTop: 2,
  },
});
