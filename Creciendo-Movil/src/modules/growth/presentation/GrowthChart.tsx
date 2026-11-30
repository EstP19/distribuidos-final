import React, { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import Svg, { Circle, Line, Polyline, Text as SvgText } from 'react-native-svg';
import { Text } from '../../../ui/text';
import { useCreciendoTheme } from '../../../ui/semantic-theme';
import { useColorScheme } from '../../../hooks/useColorScheme';
import type { AnthropometryMeasurement, BackendGrowthChart, BackendGrowthSummaryPoint, GrowthMeasurementType } from '../growth-contracts';
import { hasCanonicalBirthMeasurement, registeredBirthValue, type RegisteredBirthMetadata } from '../registered-birth';

export interface GrowthChartProps {
  activeChildName?: string;
  metricType: GrowthMeasurementType;
  measurements: AnthropometryMeasurement[];
  registeredBirth?: RegisteredBirthMetadata;
  historyStatus?: 'loading' | 'ready' | 'error';
  growthPoints?: readonly BackendGrowthSummaryPoint[];
  chart?: BackendGrowthChart;
  summaryStatus?: 'idle' | 'loading' | 'ready' | 'unavailable' | 'error';
  summaryError?: string;
  standardLabel?: string;
}

export function GrowthChart({ activeChildName, metricType, measurements, registeredBirth, historyStatus = 'ready', growthPoints = [], chart, summaryStatus = 'unavailable', standardLabel }: GrowthChartProps): React.JSX.Element {
  const theme = useCreciendoTheme();
  const [viewMode, setViewMode] = useState<'VISUAL' | 'TABLE'>('VISUAL');
  const accent = useColorScheme() === 'dark' ? '#38BDF8' : '#0369A1';
  const unit = metricType === 'WEIGHT' ? 'kg' : 'cm';
  const title = metricType === 'WEIGHT' ? 'Peso para la edad' : metricType === 'LENGTH_HEIGHT' ? 'Talla / longitud para la edad' : 'Perímetro cefálico para la edad';
  const filtered = measurements.filter((item) => item.measurementType === metricType).sort((a, b) => Date.parse(a.measuredAt) - Date.parse(b.measuredAt));
  const points = growthPoints.filter((point) => metricType === 'WEIGHT' ? point.measurementType === 'weight' : metricType === 'HEAD_CIRCUMFERENCE' ? point.measurementType === 'head_circumference' : point.measurementType === 'standing_height' || point.measurementType === 'recumbent_length');
  const devOnly = points.some((point) => point.provenance.referenceCode.startsWith('DEV_ONLY_'));
  const ageCoordinates = new Map(chart?.observations.map((point) => [point.measurementId, point.ageMonths]));
  // Geometry and dimensional unit conversion only; age and evaluation come from the server.
  const observations: { id: string; measuredAt: string; value: string | number; unit: string; time: number; numericValue: number; age: number | undefined; registeredBirth: boolean }[] = filtered.flatMap((item) => {
    const value = Number(item.value), time = Date.parse(item.measuredAt);
    const factor = item.unit === unit ? 1 : unit === 'kg' && item.unit === 'g' ? 0.001 : unit === 'cm' && item.unit === 'm' ? 100 : undefined;
    return factor !== undefined && Number.isFinite(value) && value > 0 && Number.isFinite(time)
      ? [{ ...item, time, numericValue: value * factor, age: ageCoordinates.get(item.id), registeredBirth: false }] : [];
  });
  const birth = registeredBirthValue(registeredBirth, metricType);
  const showBirth = birth && !hasCanonicalBirthMeasurement(filtered, metricType, birth.localDate, chart);
  if (showBirth) {
    // This is a date-only chart coordinate and a React key, never a clinical
    // measurement ID/timestamp. The metadata is neither stored nor assessed.
    observations.unshift({ id: 'registered-birth', measuredAt: birth.localDate, value: birth.value, unit: birth.unit, time: Date.parse(birth.localDate), numericValue: Number(birth.value), age: 0, registeredBirth: true });
    observations.sort((left, right) => left.time - right.time);
  }
  const ageAxis = observations.length > 0 && observations.every((point) => point.age !== undefined);
  const firstTime = observations[0]?.time ?? 0, lastTime = observations.at(-1)?.time ?? 0;
  const maxAge = ageAxis ? Math.max(12, Math.ceil(Math.max(...observations.map((point) => point.age!)) / 6) * 6) : 0;
  const values = observations.map((point) => point.numericValue);
  const low = values.length ? Math.min(...values) : 0, high = values.length ? Math.max(...values) : 1;
  const padding = Math.max((high - low) * 0.2, high * 0.06, unit === 'kg' ? 0.5 : 2);
  const min = Math.max(0, low - padding), max = high + padding;
  const plot = observations.map((point) => ({ ...point,
    x: ageAxis ? 42 + point.age! / maxAge * 300 : lastTime === firstTime ? 192 : 42 + (point.time - firstTime) / (lastTime - firstTime) * 300,
    y: 212 - (point.numericValue - min) / (max - min) * 164,
  }));
  const latest = plot.at(-1);
  const latestEvaluation = latest && !latest.registeredBirth ? points.find((point) => Date.parse(point.occurredAt) === latest.time && point.unit === unit && Number(point.value) === latest.numericValue) : undefined;
  const grid = Array.from({ length: 5 }, (_, index) => ({ y: 48 + index * 41, value: max - (max - min) * index / 4 }));
  const needsReview = latestEvaluation?.interpretation === 'review_required' || latestEvaluation?.interpretation === 'urgent_review';
  const approvedCopy = latestEvaluation?.interpretation === 'within_expected' ? chart?.copy.withinExpected : needsReview ? chart?.copy.reviewRequired : chart?.copy.unavailable;
  const standard = latestEvaluation?.provenance;

  return <View style={styles.stack}>
    <View testID="growth-chart-card" style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.cardBorder }]}>
      <View testID="chart-metric-title" style={styles.heading}>
        <Text style={[styles.title, { color: theme.textPrimary }]}>{title}</Text>
        <Text style={{ color: theme.textMuted }}>{unit}</Text>
      </View>
      {standardLabel && <Text style={{ color: theme.textMuted }}>{standardLabel}</Text>}
      {viewMode === 'VISUAL' ? <View testID="growth-chart-visual">
        {plot.length ? <View testID="growth-observed-chart" accessible accessibilityRole="image" accessibilityLabel={`${activeChildName ? `Niño activo: ${activeChildName}. ` : ''}Evolución de ${plot.length} ${showBirth ? 'valores, incluida la medida al nacer del perfil,' : 'registros'} en ${unit}, por ${ageAxis ? 'edad en meses' : 'fecha'}. Valores completos en Ver Tabla.`}>
          <Svg width="100%" height={250} viewBox="0 0 360 250" accessible={false}>
            {grid.map((tick, index) => <React.Fragment key={index}>
              <Line x1={42} x2={342} y1={tick.y} y2={tick.y} stroke={theme.cardBorder} strokeWidth={1} />
              <SvgText x={34} y={tick.y + 4} textAnchor="end" fontSize={11} fill={theme.textMuted}>{Number(tick.value.toFixed(unit === 'kg' ? 1 : 0))}</SvgText>
            </React.Fragment>)}
            {ageAxis ? Array.from({ length: 5 }, (_, index) => <SvgText key={index} x={42 + index * 75} y={232} textAnchor="middle" fontSize={11} fill={theme.textMuted}>{maxAge * index / 4}</SvgText>) : <>
              <SvgText x={42} y={232} fontSize={10} fill={theme.textMuted}>{plot[0].measuredAt.substring(0, 10)}</SvgText>
              {lastTime !== firstTime && <SvgText x={342} y={232} textAnchor="end" fontSize={10} fill={theme.textMuted}>{latest?.measuredAt.substring(0, 10)}</SvgText>}
            </>}
            {ageAxis && <SvgText x={342} y={248} textAnchor="end" fontSize={10} fill={theme.textMuted}>meses</SvgText>}
            {plot.length > 1 && <Polyline testID="growth-observed-line" points={plot.map((point) => `${point.x},${point.y}`).join(' ')} fill="none" stroke={accent} strokeWidth={3} strokeLinejoin="round" />}
            {plot.map((point) => <Circle testID="growth-observed-point" key={point.id} cx={point.x} cy={point.y} r={point === latest ? 6 : 4} fill={point.registeredBirth ? theme.surface : accent} stroke={point.registeredBirth ? accent : theme.surface} strokeWidth={2} />)}
            {latest && <SvgText testID="growth-latest-value" x={latest.x} y={Math.max(22, latest.y - 16)} textAnchor={latest.x > 180 ? 'end' : 'start'} fill={theme.textPrimary} fontSize={13} fontWeight="700">{latest.value} {latest.unit}</SvgText>}
          </Svg>
        </View> : <View style={styles.empty}><Feather name="bar-chart-2" size={28} color={theme.textMuted} /><Text testID="growth-observed-empty" style={{ color: theme.textMuted }}>{historyStatus === 'loading' ? 'Cargando mediciones…' : historyStatus === 'error' ? 'No se pudieron cargar las mediciones.' : 'No hay datos registrados para esta gráfica.'}</Text></View>}
        <View style={styles.legend}><View style={[styles.legendLine, { backgroundColor: accent }]} /><Text style={{ color: theme.textMuted }}>{activeChildName || 'Mediciones registradas'}</Text></View>
        {showBirth && <View testID="registered-birth-source" style={{ marginTop: 8 }}>
          <Text style={{ color: theme.textMuted, fontSize: 12 }}>Medida al nacer · Datos del perfil · {birth.localDate}</Text>
          <Text style={{ color: theme.textPrimary }}>{birth.value} {birth.unit}</Text>
        </View>}
      </View> : <View testID="growth-chart-table" style={styles.table}>
        <Text style={[styles.tableHeading, { color: theme.textPrimary }]}>Tabla de Puntos de Registro (Accesibilidad)</Text>
        {showBirth && <View testID="table-row-registered-birth" style={[styles.tableRow, { borderColor: theme.cardBorder }]}>
          <Text style={{ color: theme.textSecondary }}>{birth.localDate} · Al nacer</Text><Text style={{ color: theme.textPrimary }}>{birth.value} {birth.unit}</Text>
        </View>}
        {!filtered.length && !showBirth && <Text style={{ color: theme.textMuted }}>No hay datos registrados para esta curva.</Text>}
        {filtered.map((item) => <View key={item.id} testID={`table-row-${item.id}`} style={[styles.tableRow, { borderColor: theme.cardBorder }]}>
          <Text style={{ color: theme.textSecondary }}>{item.measuredAt.substring(0, 10)}</Text><Text style={{ color: theme.textPrimary }}>{item.value} {item.unit}</Text>
        </View>)}
      </View>}
      <Pressable testID="toggle-view-mode-btn" accessibilityRole="button" style={styles.tableButton} onPress={() => setViewMode((mode) => mode === 'VISUAL' ? 'TABLE' : 'VISUAL')}><Text style={{ color: theme.actionPrimary }}>{viewMode === 'VISUAL' ? 'Ver Tabla' : 'Ver Gráfica'}</Text></Pressable>
    </View>
    <View testID={summaryStatus === 'ready' ? 'growth-chart-ready' : summaryStatus === 'loading' || summaryStatus === 'idle' ? 'growth-chart-loading' : summaryStatus === 'error' ? 'growth-chart-summary-error' : 'growth-chart-unavailable'} style={[styles.summary, { backgroundColor: theme.surface, borderColor: theme.cardBorder }]} accessibilityRole={summaryStatus === 'error' ? 'alert' : undefined}>
      <Feather name={needsReview ? 'alert-triangle' : 'info'} size={24} color={needsReview ? theme.attention : theme.info} />
      <View style={styles.summaryText}>
        {latest?.registeredBirth && (summaryStatus === 'ready' || summaryStatus === 'unavailable') ? <>
          <Text style={[styles.summaryTitle, { color: theme.textPrimary }]}>Registro inicial al nacer</Text>
          <Text style={{ color: theme.textSecondary }}>Medida guardada en el perfil. Las evaluaciones de seguimiento se muestran cuando están disponibles.</Text>
        </> : summaryStatus === 'ready' ? <>
          <Text style={[styles.summaryTitle, { color: theme.textPrimary }]}>{latestEvaluation?.percentile != null ? `Percentil: ${latestEvaluation.percentile}` : 'Evaluación no disponible para esta métrica'}</Text>
          {approvedCopy && <Text style={{ color: theme.textSecondary }}>{approvedCopy}</Text>}
          {latestEvaluation && <Text style={{ color: theme.textMuted }}>Puntaje Z: {latestEvaluation.zScore ?? 'No disponible'}</Text>}
          {latestEvaluation && <Text style={{ color: theme.textMuted }}>{latestEvaluation.value} {latestEvaluation.unit}</Text>}
          {standard && <Text style={{ color: theme.textMuted }}>Fuente: {standard.standardKey} {standard.standardVersion}</Text>}
          {devOnly && <Text testID="growth-dev-only-badge" style={{ color: theme.attention }}>Entorno local DEV_ONLY</Text>}
        </> : summaryStatus === 'loading' || summaryStatus === 'idle' ? <Text style={{ color: theme.textSecondary }}>Cargando evaluación de crecimiento</Text> : summaryStatus === 'error' ? <><Text style={[styles.summaryTitle, { color: theme.textPrimary }]}>No se pudo cargar la evaluación</Text><Text style={{ color: theme.textMuted }}>Reintenta más tarde.</Text></> : <><Text style={[styles.summaryTitle, { color: theme.textPrimary }]}>Curva comparativa no disponible</Text><Text style={{ color: theme.textMuted }}>No hay una referencia disponible para evaluar estas mediciones.</Text></>}
      </View>
    </View>
  </View>;
}

const styles = StyleSheet.create({
  stack: { gap: 14 }, card: { padding: 18, borderWidth: 1, borderRadius: 22 },
  heading: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, marginBottom: 12 },
  title: { fontSize: 16, fontWeight: '700', flex: 1 },
  empty: { minHeight: 190, justifyContent: 'center', alignItems: 'center', gap: 12 },
  legend: { flexDirection: 'row', alignItems: 'center', gap: 10, flexWrap: 'wrap', paddingTop: 8 },
  legendLine: { width: 20, height: 3, borderRadius: 2 },
  tableButton: { minHeight: 44, justifyContent: 'center', alignSelf: 'flex-start' },
  summary: { padding: 16, borderWidth: 1, borderRadius: 20, flexDirection: 'row', gap: 12 },
  summaryText: { flex: 1, gap: 5 }, summaryTitle: { fontSize: 15, fontWeight: '700' },
  table: { gap: 8 }, tableHeading: { fontSize: 14, fontWeight: '700' },
  tableRow: { flexDirection: 'row', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8, borderBottomWidth: 1, paddingVertical: 10 },
});
