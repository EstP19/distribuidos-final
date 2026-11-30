import React from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { MeasurementDetailScreenScreen } from '../../../../screens/growth/MeasurementDetailScreenScreen';
import { growthStore, useGrowthMeasurementsState } from '../../../../modules/growth/growth-store';
import type { AnthropometryMeasurement, BackendGrowthSummaryPoint } from '../../../../modules/growth/growth-contracts';
import { getActiveChild } from '../../../../modules/platform/supabase-client';
import { Text, View, StyleSheet } from 'react-native';
import { Button } from '../../../../ui/button';

function backendMeasurementType(measurement: AnthropometryMeasurement): BackendGrowthSummaryPoint['measurementType'] {
  if (measurement.measurementType === 'WEIGHT') return 'weight';
  if (measurement.measurementType === 'HEAD_CIRCUMFERENCE') return 'head_circumference';
  return measurement.method === 'STANDING_HEIGHT' ? 'standing_height' : 'recumbent_length';
}

function findMatchingGrowthPoint(
  measurement: AnthropometryMeasurement | undefined,
  points: readonly BackendGrowthSummaryPoint[],
): BackendGrowthSummaryPoint | undefined {
  if (!measurement) return undefined;
  const matches = points.filter((point) =>
    point.measurementType === backendMeasurementType(measurement)
    && point.occurredAt === measurement.measuredAt
    && point.value === String(measurement.value)
    && point.unit === measurement.unit,
  );
  return matches.length === 1 ? matches[0] : undefined;
}

export default function MeasurementDetailRoute(): React.JSX.Element {
  const router = useRouter();
  const params = useLocalSearchParams<{ measurementId: string }>();
  const { summary } = useGrowthMeasurementsState();
  const activeChild = getActiveChild();

  const measurement = params.measurementId
    ? growthStore.getMeasurementById(params.measurementId)
    : undefined;

  const growthPoint = summary.status === 'ready'
    ? findMatchingGrowthPoint(measurement, summary.points)
    : undefined;

  if (!measurement) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorText}>Medición no encontrada.</Text>
        <Button onPress={() => router.back()}>Volver</Button>
      </View>
    );
  }

  return (
    <MeasurementDetailScreenScreen
      measurement={measurement}
      growthPoint={growthPoint}
      activeChildName={activeChild?.name}
      onBack={() => router.back()}
    />
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
    gap: 16,
  },
  errorText: {
    fontSize: 16,
    color: '#64748B',
  },
});
