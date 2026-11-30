import { AppAlert } from '@/ui/app-dialog-store';
import React, { useState, useMemo, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  TextInput,
  ActivityIndicator,
  } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useCreciendoTheme } from '../../ui/semantic-theme';
import { useColorScheme } from '../../hooks/useColorScheme';
import { CreciendoDatePickerModal } from '../../ui/date-time-picker-modal';
import { GrowthChart } from '../../modules/growth/presentation/GrowthChart';
import type { GrowthSummaryState } from '../../modules/growth/growth-store';
import { AnthropometryMeasurement } from '../../modules/growth/growth-contracts';
import { hasCanonicalBirthMeasurement, registeredBirthValue, type RegisteredBirthMetadata } from '../../modules/growth/registered-birth';

export interface ExactGrowthScreenProps {
  childName?: string;
  childAgeLabel?: string;
  summary?: GrowthSummaryState;
  loadError?: string;
  onRetry?: () => void;
  measurements?: AnthropometryMeasurement[];
  registeredBirth?: RegisteredBirthMetadata;
  onSaveMeasurement?: (data: {
    weight?: number;
    height?: number;
    headCircumference?: number;
    measuredAt: string;
  }) => Promise<void>;
  isLoading?: boolean;
  isFocused?: boolean;
}

function useSafeInsets() {
  try {
    return useSafeAreaInsets();
  } catch {
    return { top: 0, bottom: 0, left: 0, right: 0 };
  }
}

export function ExactGrowthScreen({
  childName = 'Menor',
  childAgeLabel = 'Historial de mediciones',
  summary = { status: 'unavailable', points: [] },
  loadError,
  onRetry,
  measurements = [],
  registeredBirth,
  onSaveMeasurement,
  isLoading = false,
  isFocused = true,
}: ExactGrowthScreenProps): React.JSX.Element {
  const theme = useCreciendoTheme();
  const dark = useColorScheme() === 'dark';
  const insets = useSafeInsets();
  const visibleBirth = !isLoading && !loadError && summary.errorCode !== 'NOT_AUTHORIZED' && summary.errorCode !== 'UNAUTHORIZED' ? registeredBirth : undefined;
  const hasBirthValues = (['WEIGHT', 'LENGTH_HEIGHT', 'HEAD_CIRCUMFERENCE'] as const).some((metric) => registeredBirthValue(visibleBirth, metric));

  // Mode: 'chart' | 'new'
  const [mode, setMode] = useState<'chart' | 'new'>('chart');

  // Segment: 'peso' | 'talla' | 'cefalico'
  const [activeMetric, setActiveMetric] = useState<'peso' | 'talla' | 'cefalico'>('peso');

  // Filter for records list: 'TODOS' | 'PESO' | 'TALLA' | 'CEFALICO'
  const [recordsFilter, setRecordsFilter] = useState<'TODOS' | 'PESO' | 'TALLA' | 'CEFALICO'>('TODOS');

  // Date state & picker
  const [selectedDate, setSelectedDate] = useState<Date>(() => new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);

  // Form inputs (limpios)
  const [weightInput, setWeightInput] = useState('');
  const [heightInput, setHeightInput] = useState('');
  const [headInput, setHeadInput] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!isFocused) {
      setMode('chart');
      setShowDatePicker(false);
    }
  }, [isFocused]);

  // Formatted date string in Spanish
  const dateStr = useMemo(() => {
    const day = selectedDate.getDate();
    const month = selectedDate.toLocaleString('es-ES', { month: 'long' });
    const year = selectedDate.getFullYear();
    return `${day} de ${month} de ${year}`;
  }, [selectedDate]);

  const metricType = activeMetric === 'peso' ? 'WEIGHT' : activeMetric === 'talla' ? 'LENGTH_HEIGHT' : 'HEAD_CIRCUMFERENCE';
  const selectMetric = (metric: 'peso' | 'talla' | 'cefalico') => {
    setActiveMetric(metric);
    setRecordsFilter(metric === 'peso' ? 'PESO' : metric === 'talla' ? 'TALLA' : 'CEFALICO');
  };

  // Lista COMPLETA de TODOS los registros históricos individuales de Supabase (sin colapsar)
  const displayRecords = useMemo(() => {

    const sorted = [...measurements].sort(
      (a, b) => new Date(b.measuredAt).getTime() - new Date(a.measuredAt).getTime()
    );

    const filtered = sorted.filter((m) => {
      if (recordsFilter === 'PESO') return m.measurementType === 'WEIGHT';
      if (recordsFilter === 'TALLA') return m.measurementType === 'LENGTH_HEIGHT';
      if (recordsFilter === 'CEFALICO') return m.measurementType === 'HEAD_CIRCUMFERENCE';
      return true;
    });

    const recorded = filtered.map((m) => {
      const dateObj = new Date(m.measuredAt);
      const day = dateObj.getDate();
      const monthName = dateObj.toLocaleString('es-ES', { month: 'long' });
      const hours = dateObj.getHours().toString().padStart(2, '0');
      const minutes = dateObj.getMinutes().toString().padStart(2, '0');

      const isWeight = m.measurementType === 'WEIGHT';
      const isHeight = m.measurementType === 'LENGTH_HEIGHT';

      const typeLabel = isWeight ? 'Peso' : isHeight ? 'Talla' : 'Perímetro cefálico';
      const typeIcon = isWeight ? 'trending-up' : isHeight ? 'maximize-2' : 'circle';

      return {
        rowKey: m.id,
        isBirth: false,
        typeLabel,
        typeIcon,
        valueFormatted: `${m.value} ${m.unit}`,
        dateFormatted: `${day} de ${monthName}`,
        timeFormatted: `${hours}:${minutes}`,
        isControl: m.source === 'CLINICIAN_ENTRY',
      };
    });
    const birthFacts = (['WEIGHT', 'LENGTH_HEIGHT', 'HEAD_CIRCUMFERENCE'] as const).flatMap(metric => {
      if (recordsFilter !== 'TODOS' && (recordsFilter === 'PESO' ? metric !== 'WEIGHT' : recordsFilter === 'TALLA' ? metric !== 'LENGTH_HEIGHT' : metric !== 'HEAD_CIRCUMFERENCE')) return [];
      const fact = registeredBirthValue(visibleBirth, metric);
      if (!fact || hasCanonicalBirthMeasurement(measurements, metric, fact.localDate, summary.chart)) return [];
      return [{
        // Presentation key only: this is an existing profile fact, not a new measurement ID.
        rowKey: `birth-${metric}`, isBirth: true, metric,
        typeLabel: metric === 'WEIGHT' ? 'Peso' : metric === 'LENGTH_HEIGHT' ? 'Talla' : 'Perímetro cefálico',
        typeIcon: metric === 'WEIGHT' ? 'trending-up' : metric === 'LENGTH_HEIGHT' ? 'maximize-2' : 'circle',
        valueFormatted: `${fact.value} ${fact.unit}`, dateFormatted: `${fact.localDate} · Registro inicial`,
        timeFormatted: 'Al nacer', isControl: false,
      }];
    });
    return [...recorded, ...birthFacts];
  }, [measurements, recordsFilter, visibleBirth, summary.chart]);

  const handleSave = async () => {
    if (__DEV__) console.info('[growth:save:start]');
    if (!weightInput && !heightInput && !headInput) {
      setErrorMessage('Ingresa al menos una medición (peso, talla o perímetro).');
      return;
    }

    setIsSubmitting(true);
    setErrorMessage(null);
    try {
      if (!onSaveMeasurement) throw new Error('No se puede guardar sin un menor activo.');
      if (onSaveMeasurement) {
        await onSaveMeasurement({
          weight: weightInput ? parseFloat(weightInput.replace(',', '.')) : undefined,
          height: heightInput ? parseFloat(heightInput.replace(',', '.')) : undefined,
          headCircumference: headInput ? parseFloat(headInput.replace(',', '.')) : undefined,
          measuredAt: selectedDate.toISOString(),
        });
      }
      if (__DEV__) console.info('[growth:save:success]');
      // Reset inputs after saving
      setWeightInput('');
      setHeightInput('');
      setHeadInput('');
      setMode('chart');
    } catch (e: any) {
      const allowedCodes = ['UNAUTHORIZED', 'NOT_AUTHORIZED', 'STALE', 'INVALID_VALUE', 'NETWORK_ERROR', 'SERVICE_UNAVAILABLE', 'EVALUATION_FAILED'];
      const candidateCode = e?.code ?? e?.message;
      const code = allowedCodes.includes(candidateCode) ? candidateCode : 'UNKNOWN_ERROR';
      const message = code === 'INVALID_VALUE'
        ? 'Revisa el formato de las mediciones. Los datos siguen en el formulario para que puedas corregirlos.'
        : code === 'STALE'
          ? 'El menor activo cambió. Vuelve a abrir el registro antes de guardar.'
          : code === 'UNAUTHORIZED' || code === 'NOT_AUTHORIZED'
            ? 'No se pudo verificar tu acceso para guardar la medición. Reintenta o vuelve a iniciar sesión.'
            : 'No se pudo guardar la medición. Los datos siguen en el formulario para reintentar.';
      if (__DEV__) console.info('[growth:save:error]', code, ['Error', 'TypeError', 'RangeError'].includes(e?.name) ? e.name : 'Error');
      setErrorMessage(message);
      AppAlert.alert('No se pudo guardar la medición', message);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Color tokens
  const primaryBlue = dark ? '#38BDF8' : '#0369A1';
  const selectedText = dark ? '#0B0F17' : '#FFFFFF';
  const cardBg = theme.surface;
  const inputBg = theme.inputBackground;
  const borderColor = theme.cardBorder;
  const textMuted = theme.textMuted;
  const inkText = theme.textPrimary;

  // Safe area top padding calculation
  const safeTopPadding = Math.max(insets.top > 0 ? insets.top + 6 : 16, 20);
  const safeBottomPadding = (insets.bottom || 16) + 24;

  // RENDER SCREEN 2: NUEVO REGISTRO
  if (mode === 'new') {
    return (
      <View style={[styles.container, { backgroundColor: theme.background }]}>
        {/* AppBar con Safe Area para Notch */}
        <View style={[styles.appBar, { borderBottomColor: borderColor, paddingTop: safeTopPadding }]}>
          <Pressable
            style={styles.iconBtnGhost}
            onPress={() => setMode('chart')}
            accessibilityLabel="Atrás"
          >
            <Feather name="chevron-left" size={24} color={primaryBlue} />
          </Pressable>
          <View style={styles.appBarTitleGroup}>
            <Text style={[styles.appBarTitle, { color: inkText }]}>Nuevo registro</Text>
            <Text style={[styles.appBarSubtitle, { color: textMuted }]}>
              {childName} · {childAgeLabel}
            </Text>
          </View>
          <View style={styles.spacer} />
        </View>

        <ScrollView
          style={styles.scrollContent}
          contentContainerStyle={[styles.scrollInner, { paddingBottom: safeBottomPadding }]}
          keyboardShouldPersistTaps="handled"
        >
          {errorMessage ? (
            <View style={styles.errorBanner}>
              <Feather name="alert-circle" size={16} color="#F87171" />
              <Text style={styles.errorBannerText}>{errorMessage}</Text>
            </View>
          ) : null}

          {/* Selector interactivo de Fecha con Calendario */}
          <View style={styles.fieldGroup}>
            <Text style={[styles.fieldLabel, { color: inkText }]}>Fecha de la medición *</Text>
            <Pressable
              testID="btn-select-date"
              style={[styles.inputBox, { backgroundColor: inputBg, borderColor }]}
              onPress={() => setShowDatePicker(true)}
              accessibilityRole="button"
              accessibilityLabel="Seleccionar fecha"
            >
              <Text style={[styles.inputText, { color: inkText }]}>{dateStr}</Text>
              <Feather name="calendar" size={18} color={primaryBlue} />
            </Pressable>

            {/* DateTimePicker modal con soporte iOS */}
            {showDatePicker && (
              <CreciendoDatePickerModal
                visible={showDatePicker}
                value={selectedDate}
                mode="date"
                title="Fecha de la Medición"
                maximumDate={new Date()}
                onConfirm={(date) => {
                  setShowDatePicker(false);
                  setSelectedDate(date);
                }}
                onCancel={() => setShowDatePicker(false)}
                testID="growth-date-picker"
              />
            )}
          </View>

          {/* Peso */}
          <View style={styles.fieldGroup}>
            <Text style={[styles.fieldLabel, { color: inkText }]}>Peso</Text>
            <View style={[styles.inputBox, { backgroundColor: inputBg, borderColor }]}>
              <TextInput
                testID="input-weight"
                style={[styles.numericInput, { color: inkText }]}
                keyboardType="decimal-pad"
                value={weightInput}
                onChangeText={setWeightInput}
                placeholder="Ej: 7.4"
                placeholderTextColor={textMuted}
              />
              <Text style={[styles.unitBadge, { color: textMuted }]}>kg</Text>
            </View>
          </View>

          {/* Talla / longitud */}
          <View style={styles.fieldGroup}>
            <Text style={[styles.fieldLabel, { color: inkText }]}>Talla / longitud</Text>
            <View style={[styles.inputBox, { backgroundColor: inputBg, borderColor }]}>
              <TextInput
                testID="input-height"
                style={[styles.numericInput, { color: inkText }]}
                keyboardType="decimal-pad"
                value={heightInput}
                onChangeText={setHeightInput}
                placeholder="Ej: 67.5"
                placeholderTextColor={textMuted}
              />
              <Text style={[styles.unitBadge, { color: textMuted }]}>cm</Text>
            </View>
          </View>

          {/* Perímetro cefálico */}
          <View style={styles.fieldGroup}>
            <Text style={[styles.fieldLabel, { color: inkText }]}>Perímetro cefálico</Text>
            <View style={[styles.inputBox, { backgroundColor: inputBg, borderColor }]}>
              <TextInput
                testID="input-head"
                style={[styles.numericInput, { color: inkText }]}
                keyboardType="decimal-pad"
                value={headInput}
                onChangeText={setHeadInput}
                placeholder="Ej: 42.0"
                placeholderTextColor={textMuted}
              />
              <Text style={[styles.unitBadge, { color: textMuted }]}>cm</Text>
            </View>
            <Text style={[styles.hintText, { color: textMuted }]}>
              Se solicita hasta los 36 meses.
            </Text>
          </View>

          {/* Info Card Flat */}
          <View style={[styles.infoCardFlat, { backgroundColor: cardBg, borderColor }]}>
            <Feather name="info" size={18} color={primaryBlue} style={{ marginTop: 2 }} />
            <Text style={[styles.infoCardText, { color: textMuted }]}>
              Los registros se guardan de forma segura. Los percentiles y puntajes Z provienen de la evaluación del servidor.
            </Text>
          </View>

          {/* Botón Guardar */}
          <Pressable
            testID="btn-save-measurement"
            style={[styles.primaryBtn, { backgroundColor: primaryBlue }]}
            onPress={handleSave}
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <ActivityIndicator color={selectedText} />
            ) : (
              <Text style={[styles.primaryBtnText, { color: selectedText }]}>Guardar medición</Text>
            )}
          </Pressable>
        </ScrollView>
      </View>
    );
  }

  // RENDER SCREEN 1: GRAFICA DINAMICA (SOLO DATOS REALES DE SUPABASE)
  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      {/* AppBar con Safe Area para Notch */}
      <View style={[styles.appBar, { borderBottomColor: borderColor, paddingTop: safeTopPadding }]}>
        <View style={styles.appBarTitleGroup}>
          <Text style={[styles.appBarTitle, { color: inkText }]}>Crecimiento</Text>
          <Text style={[styles.appBarSubtitle, { color: textMuted }]}>
            {childName} · {summary.chart?.currentAgeCompletedMonths != null ? `${summary.chart.currentAgeCompletedMonths} meses` : childAgeLabel}
          </Text>
        </View>
        <View style={styles.spacer} />
        {isLoading ? (
          <ActivityIndicator size="small" color={primaryBlue} style={{ marginRight: 8 }} />
        ) : null}
        <Pressable
          testID="btn-new-record"
          style={[styles.iconBtn, { backgroundColor: inputBg, borderColor }]}
          onPress={() => setMode('new')}
          accessibilityLabel="Nuevo registro"
        >
          <Feather name="plus" size={20} color={primaryBlue} />
        </Pressable>
      </View>

      <ScrollView
        style={styles.scrollContent}
        contentContainerStyle={[styles.scrollInner, { paddingBottom: safeBottomPadding }]}
        showsVerticalScrollIndicator={false}
      >
        {/* Segmented Control */}
        <View style={[styles.segmentContainer, { backgroundColor: inputBg, borderColor }]}>
          <Pressable
            style={[
              styles.segmentTab,
              activeMetric === 'peso' && [styles.segmentTabActive, { backgroundColor: primaryBlue }],
            ]}
            accessibilityRole="tab" accessibilityState={{ selected: activeMetric === 'peso' }}
            onPress={() => selectMetric('peso')}
          >
            <Text
              style={[
                styles.segmentText,
                { color: activeMetric === 'peso' ? selectedText : textMuted },
              ]}
            >
              Peso
            </Text>
          </Pressable>

          <Pressable
            style={[
              styles.segmentTab,
              activeMetric === 'talla' && [styles.segmentTabActive, { backgroundColor: primaryBlue }],
            ]}
            accessibilityRole="tab" accessibilityState={{ selected: activeMetric === 'talla' }}
            onPress={() => selectMetric('talla')}
          >
            <Text
              style={[
                styles.segmentText,
                { color: activeMetric === 'talla' ? selectedText : textMuted },
              ]}
            >
              Talla
            </Text>
          </Pressable>

          <Pressable
            style={[
              styles.segmentTab,
              activeMetric === 'cefalico' && [styles.segmentTabActive, { backgroundColor: primaryBlue }],
            ]}
            accessibilityRole="tab" accessibilityState={{ selected: activeMetric === 'cefalico' }}
            onPress={() => selectMetric('cefalico')}
          >
            <Text
              style={[
                styles.segmentText,
                { color: activeMetric === 'cefalico' ? selectedText : textMuted },
              ]}
            >
              Cefálico
            </Text>
          </Pressable>
        </View>

        {loadError ? (
          <View>
            <Text accessibilityRole="alert" style={{ color: theme.textPrimary }}>
              {loadError === 'UNAUTHORIZED' || loadError === 'NOT_AUTHORIZED'
                ? 'No se pudo verificar tu sesión para cargar las mediciones.'
                : loadError === 'INVALID_RESPONSE'
                  ? 'El servidor devolvió una respuesta de mediciones que no se pudo validar.'
                  : loadError === 'NETWORK_ERROR' || loadError === 'SERVICE_UNAVAILABLE'
                    ? 'No se pudo conectar con el servicio de mediciones.'
                    : 'No se pudieron cargar las mediciones de este menor.'}
            </Text>
            {onRetry ? (
              <Pressable testID="retry-growth-load" accessibilityRole="button" accessibilityLabel="Reintentar carga de mediciones" disabled={isLoading} onPress={onRetry} style={{ minHeight: 44, justifyContent: 'center' }}>
                <Text style={{ color: primaryBlue }}>{isLoading ? 'Reintentando…' : 'Reintentar'}</Text>
              </Pressable>
            ) : null}
          </View>
        ) : null}
        <GrowthChart
          activeChildName={childName}
          metricType={metricType}
          measurements={measurements}
          registeredBirth={visibleBirth}
          historyStatus={loadError ? 'error' : isLoading ? 'loading' : 'ready'}
          growthPoints={summary.points}
          chart={summary.chart}
          summaryStatus={summary.status}
          summaryError={summary.errorCode}
        />

        {/* Encabezado de Sección y Filtros de Registros */}
        <View style={[styles.sectionHeaderRow, { flexWrap: 'wrap', gap: 10 }]}>
          <Text style={[styles.sectionTitle, { color: textMuted }]}>
            {loadError ? 'Registros sin cargar' : isLoading ? 'Cargando registros' : `Registros (${displayRecords.length})`}
          </Text>

          {/* Filtro rápido: Todos / Peso / Talla / Cefálico */}
          <View style={styles.filterPillsRow}>
            {(['TODOS', 'PESO', 'TALLA', 'CEFALICO'] as const).map((filter) => (
              <Pressable
                key={filter}
                style={[
                  styles.filterPill,
                  recordsFilter === filter && { backgroundColor: primaryBlue, borderColor: primaryBlue },
                ]}
                onPress={() => setRecordsFilter(filter)}
              >
                <Text
                  style={[
                    styles.filterPillText,
                    { color: recordsFilter === filter ? selectedText : textMuted },
                  ]}
                >
                  {filter === 'TODOS' ? 'Todos' : filter === 'PESO' ? 'Peso' : filter === 'TALLA' ? 'Talla' : 'Cefálico'}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

        {/* Lista COMPLETA de Registros Reales de Supabase (sin colapsar) */}
        {displayRecords.length === 0 ? (
          <View style={[styles.emptyCard, { backgroundColor: cardBg, borderColor }]}>
            <Feather name="bar-chart-2" size={28} color={textMuted} />
            <Text style={[styles.emptyTitle, { color: inkText }]}>{loadError ? 'Historial no disponible' : isLoading ? 'Cargando mediciones' : hasBirthValues ? 'Sin mediciones de seguimiento' : 'No hay mediciones registradas'}</Text>
            <Text style={[styles.emptySubtitle, { color: textMuted }]}>
              {loadError ? 'Reintenta la carga para consultar las mediciones.' : isLoading ? 'Espera mientras se consulta el historial.' : 'Usa el botón + arriba a la derecha para registrar el peso, talla y perímetro cefálico.'}
            </Text>
          </View>
        ) : (
          <View style={[styles.rowsContainer, { backgroundColor: cardBg, borderColor }]}>
            {displayRecords.map((item, index) => (
              <View
                key={item.rowKey}
                testID={item.isBirth ? `birth-record-${"metric" in item ? item.metric : ""}` : `measurement-record-${item.rowKey}`}
                style={[
                  styles.recordRow,
                  index < displayRecords.length - 1 && { borderBottomColor: borderColor, borderBottomWidth: 1 },
                ]}
              >
                <View style={[styles.rulerIconBox, { backgroundColor: inputBg }]}>
                  <Feather name={item.typeIcon as any} size={18} color={primaryBlue} />
                </View>

                <View style={styles.recordTextCol}>
                  <View style={styles.recordHeaderRow}>
                    <Text style={[styles.recordTypeTag, { color: primaryBlue }]}>{item.typeLabel}</Text>
                    <Text style={[styles.recordTimeText, { color: textMuted }]}>{item.timeFormatted}</Text>
                  </View>
                  <Text style={[styles.recordDateText, { color: inkText }]}>{item.dateFormatted}</Text>
                </View>

                <View style={styles.recordValueCol}>
                  <Text style={[styles.recordMainValue, { color: inkText }]}>{item.valueFormatted}</Text>
                  <View style={styles.badgeRow}>
                    {item.isControl ? (
                      <View style={[styles.controlBadge, { backgroundColor: inputBg, borderColor }]}>
                        <Text style={[styles.controlBadgeText, { color: primaryBlue }]}>Control</Text>
                      </View>
                    ) : null}
                    <View style={[styles.statusPill, { backgroundColor: inputBg }]}>
                      <Text style={[styles.statusPillText, { color: '#10B981' }]}>{item.isBirth ? 'Datos del perfil' : 'Registrado'}</Text>
                    </View>
                  </View>
                </View>
              </View>
            ))}
          </View>
        )}

        {/* Nota Legal */}
        <Text style={[styles.legalNote, { color: textMuted }]}>
          Los resultados de crecimiento provienen del servidor y muestran su referencia. La interpretación corresponde al profesional de salud.
        </Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  appBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
  },
  appBarTitleGroup: {
    gap: 2,
    flexShrink: 1,
  },
  appBarTitle: {
    fontSize: 20,
    fontWeight: '800',
    letterSpacing: -0.3,
  },
  appBarSubtitle: {
    fontSize: 13,
    fontWeight: '500',
  },
  spacer: {
    flex: 1,
  },
  iconBtn: {
    width: 44,
    height: 44,
    flexShrink: 0,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconBtnGhost: {
    width: 38,
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 6,
  },
  scrollContent: {
    flex: 1,
  },
  scrollInner: {
    padding: 16,
    gap: 12,
  },
  segmentContainer: {
    flexDirection: 'row',
    borderRadius: 14,
    borderWidth: 1,
    padding: 3,
    gap: 4,
  },
  segmentTab: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  segmentTabActive: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  segmentText: {
    fontSize: 13,
    fontWeight: '700',
  },
  card: {
    borderRadius: 18,
    borderWidth: 1,
    padding: 14,
    paddingBottom: 10,
  },
  cardTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    paddingHorizontal: 4,
    paddingBottom: 6,
  },
  chartHeaderTitle: {
    fontSize: 15,
    fontWeight: '700',
  },
  chartHeaderUnit: {
    fontSize: 13,
    fontWeight: '600',
  },
  svgContainer: {
    width: '100%',
    height: 204,
    marginVertical: 4,
  },
  legendRow: {
    flexDirection: 'row',
    gap: 12,
    paddingTop: 8,
    paddingHorizontal: 4,
    paddingBottom: 2,
    flexWrap: 'wrap',
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  legendBox: {
    width: 16,
    height: 9,
    borderRadius: 2,
  },
  legendLine: {
    width: 16,
    height: 2.5,
    borderRadius: 2,
  },
  medianDashedBox: {
    width: 14,
    height: 0,
    borderWidth: 1,
    borderStyle: 'dashed',
  },
  legendText: {
    fontSize: 11,
    fontWeight: '500',
  },
  statusCardFlat: {
    flexDirection: 'row',
    gap: 11,
    alignItems: 'flex-start',
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
  },
  checkIconContainer: {
    marginTop: 1,
  },
  statusTextContainer: {
    flex: 1,
    gap: 2,
  },
  statusTitle: {
    fontSize: 14,
    fontWeight: '700',
  },
  statusSubtitle: {
    fontSize: 12.5,
    lineHeight: 18,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 6,
    marginBottom: 2,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 0.6,
    textTransform: 'uppercase',
  },
  filterPillsRow: {
    flexDirection: 'row',
    gap: 4,
  },
  filterPill: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  filterPillText: {
    fontSize: 11,
    fontWeight: '700',
  },
  rowsContainer: {
    borderRadius: 16,
    borderWidth: 1,
    overflow: 'hidden',
  },
  recordRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 14,
    gap: 12,
  },
  rulerIconBox: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  recordTextCol: {
    flex: 1,
    gap: 2,
  },
  recordHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  recordTypeTag: {
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  recordTimeText: {
    fontSize: 11,
    fontWeight: '500',
  },
  recordDateText: {
    fontSize: 13.5,
    fontWeight: '600',
  },
  recordValueCol: {
    alignItems: 'flex-end',
    gap: 4,
  },
  recordMainValue: {
    fontSize: 14.5,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
  },
  badgeRow: {
    flexDirection: 'row',
    gap: 4,
  },
  controlBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 5,
    borderWidth: 1,
  },
  controlBadgeText: {
    fontSize: 10,
    fontWeight: '700',
  },
  statusPill: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 5,
  },
  statusPillText: {
    fontSize: 10,
    fontWeight: '700',
  },
  emptyCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 24,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  emptyTitle: {
    fontSize: 15,
    fontWeight: '700',
  },
  emptySubtitle: {
    fontSize: 12.5,
    textAlign: 'center',
    lineHeight: 18,
  },
  legalNote: {
    fontSize: 11,
    lineHeight: 16,
    marginTop: 4,
    paddingHorizontal: 2,
  },
  fieldGroup: {
    gap: 6,
  },
  fieldLabel: {
    fontSize: 13,
    fontWeight: '700',
  },
  inputBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: 14,
    borderWidth: 1,
    paddingHorizontal: 14,
    height: 48,
  },
  inputText: {
    fontSize: 15,
    fontWeight: '600',
  },
  numericInput: {
    flex: 1,
    fontSize: 16,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
    paddingVertical: 0,
  },
  unitBadge: {
    fontSize: 14,
    fontWeight: '600',
  },
  hintText: {
    fontSize: 11.5,
    marginTop: 2,
  },
  infoCardFlat: {
    flexDirection: 'row',
    gap: 11,
    alignItems: 'flex-start',
    padding: 13,
    borderRadius: 14,
    borderWidth: 1,
  },
  infoCardText: {
    flex: 1,
    fontSize: 12.5,
    lineHeight: 18,
  },
  primaryBtn: {
    height: 50,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
  },
  primaryBtnText: {
    color: '#0B0F17',
    fontSize: 15,
    fontWeight: '800',
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(248, 113, 113, 0.1)',
    borderColor: '#F87171',
    borderWidth: 1,
    borderRadius: 12,
    padding: 10,
    gap: 8,
  },
  errorBannerText: {
    color: '#F87171',
    fontSize: 12.5,
  },
});
