import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Card, CardContent } from '../../ui/card';
import { Text } from '../../ui/text';

export interface BlwScreenScreenProps {
  countryOfCare?: 'CO' | 'US';
}

export function BlwScreenScreen({
  countryOfCare = 'CO',
}: BlwScreenScreenProps): React.JSX.Element {
  return (
    <ScrollView style={styles.container} testID="blw-screen">
      <View style={styles.header}>
        <Text style={styles.title}>Baby-Led Weaning (BLW)</Text>
        <Text style={styles.subtitle}>
          Alimentación autorregulada guiada por el bebé: señales de madurez, cortes seguros y pautas de seguridad.
        </Text>
      </View>

      <Card style={styles.card} testID="readiness-card">
        <CardContent style={styles.cardContent}>
          <Text style={styles.cardHeading}>1. Señales de Madurez para Iniciar BLW</Text>
          <Text style={styles.paragraph}>
            Antes de ofrecer sólidos enteros en cortes seguros, confirme que el bebé cumpla las siguientes condiciones objetivas:
          </Text>
          <Text style={styles.bullet}>• Mantiene la cabeza erguida y se sienta con apoyo mínimo en la silla alta.</Text>
          <Text style={styles.bullet}>• Ha perdido el reflejo de extrusión (ya no saca la comida automáticamente con la lengua).</Text>
          <Text style={styles.bullet}>• Muestra interés activo por la comida y lleva objetos a su boca con las manos.</Text>
          <Text style={styles.bullet}>• Tiene al menos 6 meses cumplidos (edad corregida en bebés prematuros).</Text>
        </CardContent>
      </Card>

      <Card style={styles.card} testID="safe-cuts-card">
        <CardContent style={styles.cardContent}>
          <Text style={styles.cardHeading}>2. Cortes y Textura Segura (Regla del Dedo)</Text>
          <Text style={styles.paragraph}>
            Los alimentos deben cocinarse al vapor o hornearse hasta que puedan aplastarse fácilmente entre los dedos índice y pulgar del adulto.
          </Text>
          <Text style={styles.bullet}>
            • <Text style={styles.bold}>Formato bastón (6-8m):</Text> Cortes alargados del tamaño del puño/dedo del adulto (ej. aguacate, camote/batata, plátano).
          </Text>
          <Text style={styles.bullet}>
            • <Text style={styles.bold}>Agarre en pinza (9-11m):</Text> Cubos blandos o piezas pequeñas para trabajar la coordinación fina.
          </Text>
        </CardContent>
      </Card>

      <Card style={styles.warningCard} testID="safety-supervision-card">
        <CardContent style={styles.cardContent}>
          <Text style={styles.warningHeading}>3. Reglas de Oro de Seguridad y Supervisión</Text>
          <Text style={styles.warningBullet}>⚠️ NUNCA dejar al bebé solo comiendo sólamente un instante.</Text>
          <Text style={styles.warningBullet}>⚠️ Alimentar SIEMPRE en posición erguida a 90 grados en la silla alta con arnés.</Text>
          <Text style={styles.warningBullet}>⚠️ Distinguir entre Arcada (Gagging - reflejo protector ruidoso y seguro) y Atragantamiento (Choking - silencioso y peligroso).</Text>
        </CardContent>
      </Card>

      <View style={styles.sourceBox}>
        <Text style={styles.sourceTitle}>Marco de Referencia Educativo:</Text>
        <Text style={styles.sourceText}>
          {countryOfCare === 'CO'
            ? 'Recomendaciones de la Sociedad Colombiana de Pediatría (SCP) y Guías GABA.'
            : 'American Academy of Pediatrics (AAP) Infant Feeding & Choking Prevention Standards.'}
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
  warningCard: {
    backgroundColor: '#FEF2F2',
    borderColor: '#FCA5A5',
    borderWidth: 1,
    borderRadius: 12,
    marginBottom: 16,
  },
  warningHeading: {
    fontSize: 15,
    fontWeight: '800',
    color: '#991B1B',
  },
  warningBullet: {
    fontSize: 12,
    color: '#B91C1C',
    lineHeight: 17,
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
