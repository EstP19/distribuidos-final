import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Button } from '../../ui/button';
import { Card, CardContent, CardHeader } from '../../ui/card';
import { Text } from '../../ui/text';
import { AnthropometryMeasurement, BackendGrowthSummaryPoint } from '../../modules/growth/growth-contracts';

export interface MeasurementDetailScreenScreenProps {
  measurement: AnthropometryMeasurement;
  growthPoint?: BackendGrowthSummaryPoint;
  activeChildName?: string;
  onBack?: () => void;
}

export function MeasurementDetailScreenScreen({
  measurement,
  growthPoint,
  activeChildName,
  onBack,
}: MeasurementDetailScreenScreenProps): React.JSX.Element {
  const formatMetricLabel = (type: string) => {
    switch (type) {
      case 'WEIGHT':
        return 'Peso corporal';
      case 'LENGTH_HEIGHT':
        return 'Talla / Estatura';
      case 'HEAD_CIRCUMFERENCE':
        return 'Perímetro cefálico';
      default:
        return type;
    }
  };

  return (
    <View style={styles.container} testID="measurement-detail-screen">
      <Card style={styles.card}>
        <CardHeader style={styles.header}>
          <Text testID="detail-title-text" style={styles.headerTitle}>
            {formatMetricLabel(measurement.measurementType)}
          </Text>
        </CardHeader>
        <CardContent style={styles.content}>
          {activeChildName && (
            <Text style={styles.activeChild} accessibilityLabel={`Niño activo: ${activeChildName}`}>
              Niño activo: {activeChildName}
            </Text>
          )}
          <View style={styles.heroCard}>
            <Text style={styles.heroCategory}>
              {measurement.measurementType === 'WEIGHT'
                ? 'PESO'
                : measurement.measurementType === 'LENGTH_HEIGHT'
                ? 'ESTATURA / TALLA'
                : 'PERÍMETRO CEFÁLICO'}
            </Text>
            <Text style={styles.heroValue} testID="detail-hero-value">
              {measurement.value}{' '}
              <Text style={styles.heroUnit}>{measurement.unit}</Text>
            </Text>
            {growthPoint && (
              <View style={styles.heroPill}>
                <Text style={styles.heroPillText}>
                  Percentil {growthPoint.percentile ?? 'No disponible'}
                </Text>
              </View>
            )}
            <Text style={styles.heroDate} testID="detail-hero-date">
              Medición del {measurement.measuredAt.substring(0, 10)}
            </Text>
          </View>

          <View style={styles.infoCard}>
            <Text style={styles.sectionTitle}>Detalles del Registro</Text>
            <View style={styles.infoRow}>
              <Text style={styles.label}>ID de Registro:</Text>
              <Text style={styles.val}>{measurement.id}</Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.label}>Origen:</Text>
              <Text style={styles.val}>{measurement.source}</Text>
            </View>
            {measurement.method && (
              <View style={styles.infoRow}>
                <Text style={styles.label}>Método:</Text>
                <Text style={styles.val}>{measurement.method}</Text>
              </View>
            )}
            {measurement.notes && (
              <View style={styles.infoRow}>
                <Text style={styles.label}>Notas:</Text>
                <Text style={styles.val}>{measurement.notes}</Text>
              </View>
            )}
          </View>

          {growthPoint ? (
            <View style={styles.backendEvalCard} testID="backend-evaluation-card" accessibilityRole="text">
              <Text style={styles.evalTitle}>Evaluación autorizada por el backend</Text>
              <View style={styles.infoRow}>
                <Text style={styles.label}>Estado:</Text>
                <Text style={styles.val}>{growthPoint.status}</Text>
              </View>
              <View style={styles.infoRow}>
                <Text style={styles.label}>Puntaje Z:</Text>
                <Text style={styles.val} testID="growth-point-zscore">{growthPoint.zScore ?? 'No disponible'}</Text>
              </View>
              <View style={styles.infoRow}>
                <Text style={styles.label}>Percentil:</Text>
                <Text style={styles.val} testID="growth-point-percentile">{growthPoint.percentile ?? 'No disponible'}</Text>
              </View>
              <View style={styles.infoRow}>
                <Text style={styles.label}>Base de edad:</Text>
                <Text style={styles.val} testID="growth-point-age-basis">{growthPoint.ageBasis}</Text>
              </View>
              <View style={styles.infoRow}>
                <Text style={styles.label}>Edad usada por backend:</Text>
                <Text style={styles.val}>{growthPoint.ageDays} días</Text>
              </View>
              <Text style={styles.disclaimerText} testID="growth-point-source">
                Fuente: {growthPoint.provenance.standardKey} {growthPoint.provenance.standardVersion}
              </Text>
              {growthPoint.warnings.length > 0 && (
                <Text style={styles.disclaimerText}>Advertencias: {growthPoint.warnings.join(', ')}</Text>
              )}
            </View>
          ) : (
            <View style={styles.unavailableCard} testID="evaluation-unavailable" accessibilityRole="text">
              <Text style={styles.evalTitle}>Evaluación de crecimiento no disponible</Text>
              <Text style={styles.disclaimerText}>
                El backend aún no cuenta con un paquete clínico aprobado. Este registro se conserva sin interpretación clínica.
              </Text>
            </View>
          )}

          <View style={styles.actionRow}>
            {onBack && (
              <Button
                testID="back-btn"
                variant="outline"
                style={styles.backBtn}
                onPress={onBack}
              >
                Volver
              </Button>
            )}
          </View>
        </CardContent>
      </Card>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
    padding: 16,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    borderColor: '#E2E8F0',
    borderWidth: 1,
    padding: 16,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  header: {
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#0F172A',
  },
  content: {
    gap: 16,
    paddingTop: 12,
  },
  heroCard: {
    backgroundColor: '#0284C7',
    padding: 24,
    borderRadius: 20,
    alignItems: 'center',
    gap: 6,
    shadowColor: '#0284C7',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 10,
    elevation: 4,
  },
  heroCategory: {
    fontSize: 12,
    fontWeight: '700',
    color: '#BAE6FD',
    letterSpacing: 1,
  },
  heroValue: {
    fontSize: 36,
    fontWeight: '900',
    color: '#FFFFFF',
  },
  heroUnit: {
    fontSize: 20,
    fontWeight: '600',
    color: '#E0F2FE',
  },
  heroPill: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 4,
    marginTop: 4,
  },
  heroPillText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  heroDate: {
    fontSize: 12,
    color: '#E0F2FE',
    marginTop: 6,
  },
  infoCard: {
    backgroundColor: '#F8FAFC',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 16,
    gap: 10,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#0F172A',
    marginBottom: 2,
  },
  evalCard: {
    backgroundColor: '#F0F9FF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#BAE6FD',
    padding: 16,
    gap: 10,
  },
  activeChild: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0369A1',
  },
  backendEvalCard: {
    backgroundColor: '#F0F9FF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#BAE6FD',
    padding: 16,
    gap: 10,
  },
  unavailableCard: {
    backgroundColor: '#F8FAFC',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    padding: 16,
    gap: 8,
  },
  evalTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#0369A1',
    marginBottom: 2,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  label: {
    fontSize: 13,
    color: '#64748B',
  },
  val: {
    fontSize: 13,
    fontWeight: '700',
    color: '#0F172A',
  },
  disclaimerText: {
    fontSize: 11,
    color: '#0284C7',
    marginTop: 6,
    fontStyle: 'italic',
    lineHeight: 15,
  },
  actionRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 4,
  },
  backBtn: {
    flex: 1,
    borderRadius: 14,
    borderColor: '#CBD5E1',
  },
});
