import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Card, CardContent } from '../../../ui/card';
import { Text } from '../../../ui/text';
import type { BackendGrowthSummaryPoint } from '../growth-contracts';

export interface CorrectedAgePresentationProps {
  readonly activeChildName?: string;
  /** A point already validated at the backend boundary. The component never derives age. */
  readonly point?: BackendGrowthSummaryPoint;
}

export function CorrectedAgePresentation({
  activeChildName,
  point,
}: CorrectedAgePresentationProps): React.JSX.Element {
  return (
    <Card style={styles.card} testID="corrected-age-presentation">
      <CardContent style={styles.content}>
        {activeChildName && (
          <Text style={styles.activeChild} accessibilityLabel={`Niño activo: ${activeChildName}`}>
            Niño activo: {activeChildName}
          </Text>
        )}

        {point ? (
          <View style={styles.readyBox} testID="corrected-age-ready" accessibilityRole="text">
            <View style={styles.row}>
              <Text style={styles.label}>Base de edad:</Text>
              <Text style={styles.value}>
                {point.ageBasis === 'corrected' ? 'Edad corregida (backend)' : 'Edad cronológica (backend)'}
              </Text>
            </View>
            <View style={styles.row}>
              <Text style={styles.label}>Edad usada:</Text>
              <Text style={styles.value} testID="corrected-age-days">{point.ageDays} días</Text>
            </View>
            <View style={styles.row}>
              <Text style={styles.label}>Estado:</Text>
              <Text style={styles.value}>{point.status}</Text>
            </View>
            <Text style={styles.sourceText}>
              Fuente: {point.provenance.standardKey} {point.provenance.standardVersion}
            </Text>
            <Text style={styles.explanationText}>
              Esta base de edad fue entregada por el backend para esta medición; la aplicación no la calcula ni la modifica.
            </Text>
          </View>
        ) : (
          <View style={styles.unavailableBox} testID="corrected-age-unavailable" accessibilityRole="text">
            <Text style={styles.unavailableTitle}>Edad para curvas no disponible</Text>
            <Text style={styles.explanationText}>
              El backend aún no cuenta con un paquete clínico aprobado para entregar la base de edad. No se muestra una edad calculada localmente.
            </Text>
          </View>
        )}
      </CardContent>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: 12,
  },
  content: {
    gap: 12,
  },
  activeChild: {
    color: '#0369A1',
    fontSize: 14,
    fontWeight: '700',
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
  },
  label: {
    fontSize: 14,
    color: '#475569',
    fontWeight: '500',
  },
  value: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0F172A',
    flexShrink: 1,
    textAlign: 'right',
  },
  readyBox: {
    backgroundColor: '#F0F9FF',
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#BAE6FD',
    gap: 8,
  },
  unavailableBox: {
    backgroundColor: '#F8FAFC',
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    gap: 6,
  },
  unavailableTitle: {
    fontSize: 14,
    color: '#334155',
    fontWeight: '700',
  },
  sourceText: {
    fontSize: 12,
    color: '#0369A1',
    fontWeight: '500',
  },
  explanationText: {
    fontSize: 11,
    color: '#475569',
    fontStyle: 'italic',
    lineHeight: 15,
  },
});
