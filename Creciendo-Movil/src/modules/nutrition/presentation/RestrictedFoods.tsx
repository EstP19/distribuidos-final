import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Card, CardContent } from '../../../ui/card';
import { Text } from '../../../ui/text';

export interface RestrictedFoodsProps {
  ageMonths: number;
}

export function RestrictedFoods({ ageMonths }: RestrictedFoodsProps): React.JSX.Element {
  return (
    <Card style={styles.card} testID="restricted-foods-component">
      <CardContent style={styles.cardContent}>
        <Text style={styles.title}>Alimentos Restringidos y Prohibidos por Edad</Text>

        {ageMonths < 12 ? (
          <View style={styles.restrictionBox} testID="under-12m-restrictions">
            <Text style={styles.boxTitle}>Restricciones Abedules antes de los 12 meses:</Text>
            <Text style={styles.item}>
              🚫 <Text style={styles.bold}>Miel de abejas:</Text> RIESGO DE BOTULISMO INFANTIL. Estrictamente prohibida antes del año.
            </Text>
            <Text style={styles.item}>
              🚫 <Text style={styles.bold}>Leche entera de vaca:</Text> Difícil digestión y riesgo de microsangrados intestinales antes de los 12m.
            </Text>
            <Text style={styles.item}>
              🚫 <Text style={styles.bold}>Sal y azúcares añadidos:</Text> Sobrecarga renal y sobreestimulación del paladar.
            </Text>
            <Text style={styles.item}>
              🚫 <Text style={styles.bold}>Infusiones, tés o tés de hierbas:</Text> Riesgo de toxicidad o interferencia en la absorción de hierro.
            </Text>
            <Text style={styles.item}>
              🚫 <Text style={styles.bold}>Jugos de frutas (incluso naturales):</Text> Aportan azúcares libres sin la fibra natural de la fruta entera.
            </Text>
          </View>
        ) : (
          <View style={styles.restrictionBox} testID="over-12m-restrictions">
            <Text style={styles.boxTitle}>Pautas a partir de los 12 meses:</Text>
            <Text style={styles.item}>
              • La miel y la leche entera de vaca pueden introducirse previa autorización pediátrica.
            </Text>
            <Text style={styles.item}>
              • Mantener la sal y los azúcares añadidos al mínimo estricto.
            </Text>
          </View>
        )}

        <Text style={styles.safetyFootnote}>
          Basado en recomendaciones internacionales OMS / AAP / GABIN Colombia v2026.
        </Text>
      </CardContent>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderColor: '#E2E8F0',
    borderWidth: 1,
    borderRadius: 12,
  },
  cardContent: {
    padding: 16,
    gap: 12,
  },
  title: {
    fontSize: 16,
    fontWeight: '800',
    color: '#0F172A',
  },
  restrictionBox: {
    backgroundColor: '#FEF2F2',
    borderColor: '#FCA5A5',
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
    gap: 6,
  },
  boxTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: '#991B1B',
    marginBottom: 2,
  },
  bold: {
    fontWeight: '700',
    color: '#7F1D1D',
  },
  item: {
    fontSize: 12,
    color: '#B91C1C',
    lineHeight: 17,
  },
  safetyFootnote: {
    fontSize: 11,
    color: '#64748B',
    fontStyle: 'italic',
  },
});
