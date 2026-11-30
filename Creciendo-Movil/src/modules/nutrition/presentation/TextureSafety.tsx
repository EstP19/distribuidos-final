import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Card, CardContent } from '../../../ui/card';
import { Text } from '../../../ui/text';

export interface TextureSafetyProps {
  ageMonths: number;
}

export function TextureSafety({ ageMonths }: TextureSafetyProps): React.JSX.Element {
  return (
    <Card style={styles.card} testID="texture-safety-component">
      <CardContent style={styles.cardContent}>
        <Text style={styles.title}>Seguridad en Texturas y Prevención de Atragantamiento</Text>

        <View style={styles.infoBox}>
          <Text style={styles.sectionTitle}>
            Pauta de Textura para Edad ({ageMonths} meses):
          </Text>
          <Text style={styles.infoText}>
            {ageMonths < 6
              ? 'Líquido exclusivo (Leche materna o fórmula). Sin sólidos ni cereales en biberón.'
              : ageMonths < 9
              ? 'Purés cremosos a majados blandos. Texturas que se deshacen con la lengua en el paladar.'
              : ageMonths < 12
              ? 'Trozos suaves aplastables entre los dedos índice y pulgar, o picado fino.'
              : 'Trozos de la dieta familiar en tamaños adecuados sin formas cilíndricas duras.'}
          </Text>
        </View>

        <View style={styles.hazardBox}>
          <Text style={styles.hazardTitle}>Alimentos con Alto Riesgo de Atragantamiento (Evitar o Modificar):</Text>
          <Text style={styles.hazardItem}>🚫 Uvas enteras o tomates cherry (Cortar siempre a lo largo en cuartos).</Text>
          <Text style={styles.hazardItem}>🚫 Salchichas o trozos cilíndricos de carne (Cortar longitudinalmente en tiras).</Text>
          <Text style={styles.hazardItem}>🚫 Frutos secos enteros, maní o nueces (Ofrecer solo como mantequilla diluida).</Text>
          <Text style={styles.hazardItem}>🚫 Zanahoria o manzana cruda dura (Cocinar al vapor o rallar fino).</Text>
          <Text style={styles.hazardItem}>🚫 Palomitas de maíz / crispetas, caramelos duros o chicles.</Text>
        </View>

        <View style={styles.emergencyBoundaryBox}>
          <Text style={styles.emergencyText}>
            🚨 Invariante Pediátrica de Emergencia: Ante una obstrucción severa de la vía aérea (bebé silencioso, sin llanto, labios morados), acuda inmediatamente a Urgencias o active los servicios de emergencia (123 / 911). Creciendo no reemplaza la maniobra médica de desobstrucción.
          </Text>
        </View>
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
  infoBox: {
    backgroundColor: '#F0F9FF',
    borderColor: '#BAE6FD',
    borderWidth: 1,
    borderRadius: 8,
    padding: 10,
    gap: 4,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#0369A1',
  },
  infoText: {
    fontSize: 12,
    color: '#0284C7',
    lineHeight: 17,
  },
  hazardBox: {
    backgroundColor: '#FFFBEB',
    borderColor: '#FCD34D',
    borderWidth: 1,
    borderRadius: 8,
    padding: 10,
    gap: 4,
  },
  hazardTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#92400E',
  },
  hazardItem: {
    fontSize: 12,
    color: '#B45309',
    lineHeight: 16,
  },
  emergencyBoundaryBox: {
    backgroundColor: '#FEF2F2',
    borderColor: '#FCA5A5',
    borderWidth: 1,
    borderRadius: 8,
    padding: 10,
  },
  emergencyText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#991B1B',
    lineHeight: 15,
  },
});
