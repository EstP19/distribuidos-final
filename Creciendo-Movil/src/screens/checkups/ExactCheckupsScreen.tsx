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
  AppState,
  Platform,
  Modal,
} from 'react-native';
import Svg, { Path, G, Rect, Circle } from 'react-native-svg';
import DateTimePicker, { type DateTimePickerEvent } from '@react-native-community/datetimepicker';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import { useCreciendoTheme } from '../../ui/semantic-theme';
import { CreciendoDatePickerModal } from '../../ui/date-time-picker-modal';

export interface CheckupRecord {
  id: string;
  type: string;
  doctorName?: string;
  date: string;
  dateRaw: string;
  hasGrowthFeed?: boolean;
  weightKg?: number;
  heightCm?: number;
  headCm?: number;
  notes?: string;
  nextAppointmentDate?: string;
  attachmentsCount?: number;
}

export interface BirthData {
  date?: string;
  weightGrams?: number;
  lengthCm?: number;
  headCm?: number;
  bloodType?: string;
  gestationalWeeks?: number;
  allergies?: string[];
  hospital?: string;
}

export interface TimelineEvent {
  id: string;
  dateLabel: string;
  yearLabel: string;
  rawDate: string;
  type: 'vaccine' | 'checkup' | 'growth' | 'birth' | 'milestone';
  title: string;
  subtitle: string;
  nodeBg: string;
  nodeColor: string;
  badge?: string;
  doctorName?: string;
  weightKg?: number;
  heightCm?: number;
  headCm?: number;
  notes?: string;
  extraDetails?: string;
}

export interface ExactCheckupsScreenProps {
  childName?: string;
  childBirthDate?: string;
  childAgeMonths?: number;
  birthData?: BirthData;
  checkups?: CheckupRecord[];
  timelineEvents?: TimelineEvent[];
  onSaveCheckup?: (data: {
    type: string;
    doctorName?: string;
    date: string;
    weight?: number;
    height?: number;
    headCircumference?: number;
    notes?: string;
    nextAppointmentDate?: string;
  }) => Promise<void>;
  onScheduleReminder?: (upcoming: { title: string; targetDate: Date }) => Promise<boolean>;
  isReminderActive?: boolean;
  isLoading?: boolean;
}

function useSafeInsets() {
  try {
    return useSafeAreaInsets();
  } catch {
    return { top: 0, bottom: 0, left: 0, right: 0 };
  }
}

// Icono SVG oficial de Control Médico / Estetoscopio
function CheckupStethoscopeIcon({ size = 22, color = '#38BDF8' }: { size?: number; color?: string }) {
  return (
    <Svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <Circle cx="5.2" cy="2.9" r="0.9" fill={color} stroke="none" />
      <Circle cx="13.4" cy="2.9" r="0.9" fill={color} stroke="none" />
      <Path d="M5.2 3.4v5.2a4.1 4.1 0 0 0 8.2 0V3.4" />
      <Path d="M9.3 12.7v1.6a4.4 4.4 0 0 0 8.8 0v-1.1" />
      <Circle cx="18.1" cy="10.5" r="2.2" />
    </Svg>
  );
}

// Icono SVG Jeringa rotada -45°
function SyringeRotatedIcon({ size = 18, color = '#38BDF8' }: { size?: number; color?: string }) {
  return (
    <Svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <G transform="rotate(-45 12 12)">
        <Path d="M12 2.6v3.2" />
        <Path d="M9.6 5.8h4.8" />
        <Rect x="9" y="5.8" width="6" height="10.4" rx="1.4" />
        <Path d="M12 8.4h2.2M12 11h2.2" />
        <Path d="M12 16.2v3.4" />
        <Path d="M9.8 19.6h4.4" />
      </G>
    </Svg>
  );
}

// Icono SVG Gráfica Crecimiento
function GrowthChartSvgIcon({ size = 18, color = '#38BDF8' }: { size?: number; color?: string }) {
  return (
    <Svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <Path d="M4 3.5v16a1 1 0 0 0 1 1h15.5" />
      <Path d="M7.5 15.6 11 11l3 2.4 5.4-6.6" />
      <Circle cx="19.4" cy="6.8" r="1.5" fill={color} stroke="none" />
    </Svg>
  );
}

// Icono SVG Estrella Nacimiento
function BirthStarSvgIcon({ size = 18, color = '#D97706' }: { size?: number; color?: string }) {
  return (
    <Svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <Path d="M12 3.6 14.6 9l5.9.7-4.3 4.1 1.1 5.9-5.3-2.9-5.3 2.9 1.1-5.9L3.5 9.7 9.4 9z" />
    </Svg>
  );
}

// Icono SVG Hito / Trofeo
function MilestoneSvgIcon({ size = 18, color = '#A855F7' }: { size?: number; color?: string }) {
  return (
    <Svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <Path d="M6 9H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h2M18 9h2a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2h-2M4 22h16M10 14.66V17c0 .55-.45 1-1 1H7v4h10v-4h-2c-.55 0-1-.45-1-1v-2.34M6 3h12v7a6 6 0 0 1-12 0V3z" />
    </Svg>
  );
}

// Esquema de controles oficiales según Norma Técnica Colombiana (Res. 3280 / AAP / OMS)
const OFFICIAL_CHECKUP_TYPES = [
  'Control del recién nacido (3–5 días)',
  'Control de 1 mes',
  'Control de los 2 meses',
  'Control de los 3 meses',
  'Control de los 4 meses',
  'Control de los 5 meses',
  'Control de los 6 meses (Inicio AC)',
  'Control de los 7 meses',
  'Control de los 8 meses',
  'Control de los 9 meses',
  'Control de los 10 meses',
  'Control de los 11 meses',
  'Control de los 12 meses (1 año)',
  'Control de los 15 meses',
  'Control de los 18 meses',
  'Control de los 24 meses (2 años)',
  'Pediatría general',
  'Control de crecimiento y desarrollo',
  'Consulta prioritaria / Urgencias',
];

function formatNumericDayMonth(rawDate?: string, fallback = ''): string {
  if (!rawDate) return fallback;
  const d = new Date(rawDate);
  if (isNaN(d.getTime())) return fallback;
  const day = String(d.getDate()).padStart(2, '0');
  const month = String(d.getMonth() + 1).padStart(2, '0');
  return `${day}-${month}`;
}

function formatNumericYear(rawDate?: string, fallback = ''): string {
  if (!rawDate) return fallback;
  const d = new Date(rawDate);
  if (isNaN(d.getTime())) return fallback;
  return String(d.getFullYear());
}

export function ExactCheckupsScreen({
  childName = 'Martina',
  childBirthDate = '19 de febrero de 2026',
  childAgeMonths = 7,
  birthData,
  checkups = [],
  timelineEvents = [],
  onSaveCheckup,
  onScheduleReminder,
  isReminderActive = false,
  isLoading = false,
}: ExactCheckupsScreenProps): React.JSX.Element {
  const theme = useCreciendoTheme();
  const insets = useSafeInsets();

  const [isReminded, setIsReminded] = useState(isReminderActive);
  const [reminderPending, setReminderPending] = useState(false);
  useEffect(() => {
    setIsReminded(isReminderActive);
  }, [isReminderActive]);

  // Mode: 'list' | 'new' | 'timeline'
  const [viewMode, setViewMode] = useState<'list' | 'new' | 'timeline'>('list');

  // Timeline filters & detail modal
  const [timelineFilter, setTimelineFilter] = useState<'all' | 'birth' | 'checkup' | 'growth' | 'vaccine' | 'milestone'>('all');
  const [selectedTimelineEvent, setSelectedTimelineEvent] = useState<TimelineEvent | null>(null);

  // Form states
  const [selectedDate, setSelectedDate] = useState<Date>(() => new Date());
  const [referenceTime, setReferenceTime] = useState(Date.now);
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') setReferenceTime(Date.now());
    });
    return () => subscription.remove();
  }, []);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [selectedType, setSelectedType] = useState('Pediatría general');
  const [showTypeSelectModal, setShowTypeSelectModal] = useState(false);
  const [doctorInput, setDoctorInput] = useState('');

  // Medidas somatométricas (Peso, Talla y Cefálico)
  const [weightInput, setWeightInput] = useState('');
  const [heightInput, setHeightInput] = useState('');
  const [headInput, setHeadInput] = useState('');

  const [notesInput, setNotesInput] = useState('');
  const [nextAppDate, setNextAppDate] = useState<Date>(() => {
    const d = new Date();
    d.setDate(d.getDate() + 30);
    return d;
  });
  const [showNextDatePicker, setShowNextDatePicker] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Color tokens
  const primaryBlue = '#38BDF8';
  const cardBg = theme.surface;
  const inputBg = theme.inputBackground;
  const borderColor = theme.cardBorder;
  const textMuted = theme.textMuted;
  const inkText = theme.textPrimary;

  // Status colors
  const stDone = '#10B981';
  const stDoneBg = 'rgba(16, 185, 129, 0.12)';
  const brandCardBg = 'rgba(56, 189, 248, 0.08)';

  // Safe area insets
  const safeTopPadding = Math.max(insets.top > 0 ? insets.top + 6 : 16, 20);
  const safeBottomPadding = (insets.bottom || 16) + 24;

  const filteredTimelineEvents = useMemo(() => {
    if (timelineFilter === 'all') return timelineEvents;
    return timelineEvents.filter((e) => e.type === timelineFilter);
  }, [timelineEvents, timelineFilter]);

  const formattedSelectedDate = useMemo(() => {
    const day = selectedDate.getDate();
    const month = selectedDate.toLocaleString('es-ES', { month: 'long' });
    const year = selectedDate.getFullYear();
    return `${day} de ${month} de ${year}`;
  }, [selectedDate]);

  const formattedNextDate = useMemo(() => {
    const day = nextAppDate.getDate();
    const month = nextAppDate.toLocaleString('es-ES', { month: 'long' });
    const year = nextAppDate.getFullYear();
    return `${day} de ${month} de ${year}`;
  }, [nextAppDate]);

  // Cálculo automático del próximo control recomendado por edad
  const recommendedUpcoming = useMemo(() => {
    const nextTargetMonth = childAgeMonths < 12 ? childAgeMonths + 1 : childAgeMonths + 3;
    const daysRemaining = Math.max(1, Math.round((nextAppDate.getTime() - referenceTime) / (1000 * 60 * 60 * 24)));
    const dayName = nextAppDate.toLocaleString('es-ES', { weekday: 'long' });
    const capitalizedDayName = dayName.charAt(0).toUpperCase() + dayName.slice(1);
    const dayNum = nextAppDate.getDate();
    const monthName = nextAppDate.toLocaleString('es-ES', { month: 'long' });

    return {
      title: `Pediatría · control de los ${nextTargetMonth} meses`,
      subtitle: `${capitalizedDayName} ${dayNum} de ${monthName} · faltan ${daysRemaining} días`,
    };
  }, [childAgeMonths, nextAppDate, referenceTime]);

  const handleDateChange = (event: DateTimePickerEvent, date?: Date) => {
    if (Platform.OS === 'android') setShowDatePicker(false);
    if (event.type === 'dismissed') {
      setShowDatePicker(false);
      return;
    }
    if (date) setSelectedDate(date);
  };

  const handleNextDateChange = (event: DateTimePickerEvent, date?: Date) => {
    if (Platform.OS === 'android') setShowNextDatePicker(false);
    if (event.type === 'dismissed') {
      setShowNextDatePicker(false);
      return;
    }
    if (date) setNextAppDate(date);
  };

  const handleSave = async () => {
    setIsSubmitting(true);
    setErrorMessage(null);
    try {
      if (onSaveCheckup) {
        await onSaveCheckup({
          type: selectedType,
          doctorName: doctorInput.trim() || undefined,
          date: selectedDate.toISOString(),
          weight: weightInput ? parseFloat(weightInput.replace(',', '.')) : undefined,
          height: heightInput ? parseFloat(heightInput.replace(',', '.')) : undefined,
          headCircumference: headInput ? parseFloat(headInput.replace(',', '.')) : undefined,
          notes: notesInput.trim() || undefined,
          nextAppointmentDate: nextAppDate.toISOString(),
        });
      }
      setDoctorInput('');
      setWeightInput('');
      setHeightInput('');
      setHeadInput('');
      setNotesInput('');
      setViewMode('list');
    } catch (err: any) {
      setErrorMessage(err?.message || 'Error guardando control.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // ==========================================
  // PANTALLA 3: HISTORIAL (TIMELINE INTEGRADO)
  // ==========================================
  if (viewMode === 'timeline') {
    return (
      <View style={[styles.container, { backgroundColor: theme.background }]}>
        <View style={[styles.appBar, { borderBottomColor: borderColor, paddingTop: safeTopPadding }]}>
          <Pressable
            testID="btn-back-timeline"
            style={styles.iconBtnGhost}
            onPress={() => setViewMode('list')}
            accessibilityLabel="Atrás"
          >
            <Svg viewBox="0 0 24 24" width={24} height={24} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <Path d="M15.5 5 8.5 12l7 7" stroke={primaryBlue} />
            </Svg>
          </Pressable>
          <View style={styles.appBarTitleGroup}>
            <Text style={[styles.appBarTitle, { color: inkText }]}>Historial</Text>
            <Text style={[styles.appBarSubtitle, { color: textMuted }]}>
              {childName} · {timelineEvents.length} eventos
            </Text>
          </View>
          <View style={styles.spacer} />
        </View>

        {/* Filtros de la Línea de Tiempo */}
        <View style={[styles.filterBarContainer, { borderBottomColor: borderColor }]}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.filterRow}
          >
            {[
              { key: 'all', label: `Todos (${timelineEvents.length})` },
              { key: 'birth', label: 'Nacimiento' },
              { key: 'checkup', label: 'Controles' },
              { key: 'growth', label: 'Crecimiento' },
              { key: 'vaccine', label: 'Vacunas' },
              { key: 'milestone', label: 'Hitos' },
            ].map((f) => {
              const isSelected = timelineFilter === f.key;
              return (
                <Pressable
                  key={f.key}
                  style={[
                    styles.filterChip,
                    {
                      backgroundColor: isSelected ? primaryBlue : inputBg,
                      borderColor: isSelected ? primaryBlue : borderColor,
                    },
                  ]}
                  onPress={() => setTimelineFilter(f.key as any)}
                >
                  <Text
                    style={[
                      styles.filterChipText,
                      {
                        color: isSelected ? '#0B0F17' : inkText,
                        fontWeight: isSelected ? '700' : '600',
                      },
                    ]}
                  >
                    {f.label}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
        </View>

        <ScrollView
          style={styles.scrollContent}
          contentContainerStyle={[styles.scrollInner, { paddingBottom: safeBottomPadding }]}
          showsVerticalScrollIndicator={false}
        >
          {filteredTimelineEvents.length === 0 ? (
            <View style={[styles.emptyCard, { backgroundColor: cardBg, borderColor }]}>
              <Feather name="clock" size={32} color={textMuted} />
              <Text style={[styles.emptyTitle, { color: inkText }]}>Sin eventos en este filtro</Text>
              <Text style={[styles.emptySub, { color: textMuted }]}>
                No hay registros que coincidan con la categoría seleccionada.
              </Text>
            </View>
          ) : (
            <View style={styles.timelineContainer}>
              {filteredTimelineEvents.map((evt, idx) => (
                <Pressable
                  key={evt.id || idx}
                  style={styles.timelineRow}
                  onPress={() => setSelectedTimelineEvent(evt)}
                >
                  {/* Columna Fecha e Icono a la izquierda: Icono encima, día-mes numérico, año debajo */}
                  <View style={styles.timelineWhenCol}>
                    <View style={[styles.timelineNodeBox, { backgroundColor: evt.nodeBg }]}>
                      {evt.type === 'vaccine' ? (
                        <SyringeRotatedIcon size={18} color={evt.nodeColor} />
                      ) : evt.type === 'birth' ? (
                        <BirthStarSvgIcon size={18} color={evt.nodeColor} />
                      ) : evt.type === 'growth' ? (
                        <GrowthChartSvgIcon size={18} color={evt.nodeColor} />
                      ) : evt.type === 'milestone' ? (
                        <MilestoneSvgIcon size={18} color={evt.nodeColor} />
                      ) : (
                        <CheckupStethoscopeIcon size={18} color={evt.nodeColor} />
                      )}
                    </View>
                    <Text style={[styles.timelineWhenDay, { color: inkText }]}>
                      {formatNumericDayMonth(evt.rawDate, evt.dateLabel)}
                    </Text>
                    <Text style={[styles.timelineWhenYear, { color: textMuted }]}>
                      {formatNumericYear(evt.rawDate, evt.yearLabel)}
                    </Text>
                  </View>

                  {/* Contenido a la derecha */}
                  <View style={[styles.timelineContentCol, { backgroundColor: cardBg, borderColor }]}>
                    <View style={styles.timelineContentHeader}>
                      <Text style={[styles.timelineTitle, { color: inkText }]}>{evt.title}</Text>
                      {evt.badge ? (
                        <View style={[styles.eventBadge, { backgroundColor: evt.nodeBg }]}>
                          <Text style={[styles.eventBadgeText, { color: evt.nodeColor }]}>{evt.badge}</Text>
                        </View>
                      ) : null}
                    </View>
                    <Text style={[styles.timelineSub, { color: textMuted }]} numberOfLines={2}>
                      {evt.subtitle}
                    </Text>

                  </View>
                </Pressable>
              ))}
            </View>
          )}
        </ScrollView>

        {/* Modal de Detalle de Evento */}
        {selectedTimelineEvent && (
          <Modal
            visible={!!selectedTimelineEvent}
            transparent
            animationType="fade"
            onRequestClose={() => setSelectedTimelineEvent(null)}
          >
            <Pressable style={styles.modalBackdrop} onPress={() => setSelectedTimelineEvent(null)}>
              <Pressable
                style={[styles.detailModalCard, { backgroundColor: cardBg, borderColor }]}
                onPress={(e) => e.stopPropagation()}
              >
                <View style={styles.modalHeader}>
                  <View style={styles.modalHeaderTitleRow}>
                    <View style={[styles.eventDetailIconBox, { backgroundColor: selectedTimelineEvent.nodeBg }]}>
                      {selectedTimelineEvent.type === 'birth' ? (
                        <BirthStarSvgIcon size={20} color={selectedTimelineEvent.nodeColor} />
                      ) : selectedTimelineEvent.type === 'growth' ? (
                        <GrowthChartSvgIcon size={20} color={selectedTimelineEvent.nodeColor} />
                      ) : selectedTimelineEvent.type === 'vaccine' ? (
                        <SyringeRotatedIcon size={20} color={selectedTimelineEvent.nodeColor} />
                      ) : selectedTimelineEvent.type === 'milestone' ? (
                        <MilestoneSvgIcon size={20} color={selectedTimelineEvent.nodeColor} />
                      ) : (
                        <CheckupStethoscopeIcon size={20} color={selectedTimelineEvent.nodeColor} />
                      )}
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.detailModalTitle, { color: inkText }]}>{selectedTimelineEvent.title}</Text>
                      <Text style={[styles.detailModalDate, { color: textMuted }]}>
                        {selectedTimelineEvent.dateLabel} {selectedTimelineEvent.yearLabel}
                      </Text>
                    </View>
                  </View>
                  <Pressable onPress={() => setSelectedTimelineEvent(null)} hitSlop={8}>
                    <Feather name="x" size={20} color={textMuted} />
                  </Pressable>
                </View>

                {/* Métricas / Somatometría */}
                {(selectedTimelineEvent.weightKg || selectedTimelineEvent.heightCm || selectedTimelineEvent.headCm) && (
                  <View style={[styles.detailMetricsGrid, { backgroundColor: inputBg, borderColor }]}>
                    {selectedTimelineEvent.weightKg ? (
                      <View style={styles.detailMetricCol}>
                        <Text style={[styles.detailMetricLabel, { color: textMuted }]}>Peso</Text>
                        <Text style={[styles.detailMetricValue, { color: inkText }]}>{selectedTimelineEvent.weightKg} kg</Text>
                      </View>
                    ) : null}
                    {selectedTimelineEvent.heightCm ? (
                      <View style={styles.detailMetricCol}>
                        <Text style={[styles.detailMetricLabel, { color: textMuted }]}>Talla</Text>
                        <Text style={[styles.detailMetricValue, { color: inkText }]}>{selectedTimelineEvent.heightCm} cm</Text>
                      </View>
                    ) : null}
                    {selectedTimelineEvent.headCm ? (
                      <View style={styles.detailMetricCol}>
                        <Text style={[styles.detailMetricLabel, { color: textMuted }]}>Cefálico</Text>
                        <Text style={[styles.detailMetricValue, { color: inkText }]}>{selectedTimelineEvent.headCm} cm</Text>
                      </View>
                    ) : null}
                  </View>
                )}

                {selectedTimelineEvent.doctorName && (
                  <View style={styles.detailInfoRow}>
                    <Feather name="user" size={16} color={primaryBlue} />
                    <Text style={[styles.detailInfoText, { color: inkText }]}>
                      Profesional: {selectedTimelineEvent.doctorName}
                    </Text>
                  </View>
                )}

                {selectedTimelineEvent.notes && (
                  <View style={[styles.detailNotesCard, { backgroundColor: inputBg, borderColor }]}>
                    <Text style={[styles.detailNotesLabel, { color: textMuted }]}>Observaciones y detalles:</Text>
                    <Text style={[styles.detailNotesText, { color: inkText }]}>{selectedTimelineEvent.notes}</Text>
                  </View>
                )}

                {selectedTimelineEvent.extraDetails && (
                  <View style={styles.detailInfoRow}>
                    <Feather name="info" size={16} color={primaryBlue} />
                    <Text style={[styles.detailInfoText, { color: textMuted }]}>{selectedTimelineEvent.extraDetails}</Text>
                  </View>
                )}

                <Pressable
                  style={[styles.btnPrimarySolid, { backgroundColor: primaryBlue, marginTop: 14 }]}
                  onPress={() => setSelectedTimelineEvent(null)}
                >
                  <Text style={styles.btnPrimarySolidText}>Cerrar</Text>
                </Pressable>
              </Pressable>
            </Pressable>
          </Modal>
        )}
      </View>
    );
  }

  // ==========================================
  // PANTALLA 2: REGISTRAR CONTROL
  // ==========================================
  if (viewMode === 'new') {
    return (
      <View style={[styles.container, { backgroundColor: theme.background }]}>
        <View style={[styles.appBar, { borderBottomColor: borderColor, paddingTop: safeTopPadding }]}>
          <Pressable
            testID="btn-back-new-checkup"
            style={styles.iconBtnGhost}
            onPress={() => setViewMode('list')}
            accessibilityLabel="Atrás"
          >
            <Svg viewBox="0 0 24 24" width={24} height={24} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <Path d="M15.5 5 8.5 12l7 7" stroke={primaryBlue} />
            </Svg>
          </Pressable>
          <View style={styles.appBarTitleGroup}>
            <Text style={[styles.appBarTitle, { color: inkText }]}>Registrar control</Text>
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

          {/* Campo 1: Fecha * */}
          <View style={styles.fieldGroup}>
            <Text style={[styles.fieldLabel, { color: inkText }]}>Fecha *</Text>
            <Pressable
              testID="btn-select-checkup-date"
              style={[styles.inputBox, { backgroundColor: inputBg, borderColor }]}
              onPress={() => setShowDatePicker(true)}
            >
              <Text style={[styles.inputText, { color: inkText }]}>{formattedSelectedDate}</Text>
              <Svg viewBox="0 0 24 24" width={20} height={20} fill="none" stroke={primaryBlue} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <Rect x="3.4" y="5.2" width="17.2" height="15.4" rx="2.4" />
                <Path d="M3.4 10.1h17.2M8.2 3v4.2M15.8 3v4.2" />
              </Svg>
            </Pressable>

            {showDatePicker && (
              <CreciendoDatePickerModal
                visible={showDatePicker}
                value={selectedDate}
                mode="date"
                title="Fecha del Control"
                maximumDate={new Date()}
                onConfirm={(date) => {
                  setShowDatePicker(false);
                  setSelectedDate(date);
                }}
                onCancel={() => setShowDatePicker(false)}
                testID="checkup-date-picker"
              />
            )}
          </View>

          {/* Campo 2: Tipo de control (SELECT DESPLEGABLE) */}
          <View style={styles.fieldGroup}>
            <Text style={[styles.fieldLabel, { color: inkText }]}>Tipo de control</Text>
            <Pressable
              testID="btn-open-type-select"
              style={[styles.inputBox, { backgroundColor: inputBg, borderColor }]}
              onPress={() => setShowTypeSelectModal(true)}
            >
              <Text style={[styles.inputText, { color: inkText }]}>{selectedType}</Text>
              <Feather name="chevron-down" size={20} color={primaryBlue} />
            </Pressable>
          </View>

          {/* Modal Select Desplegable para Tipo de Control */}
          <Modal
            visible={showTypeSelectModal}
            transparent
            animationType="fade"
            onRequestClose={() => setShowTypeSelectModal(false)}
          >
            <Pressable
              style={styles.modalBackdrop}
              onPress={() => setShowTypeSelectModal(false)}
            >
              <View style={[styles.modalSheet, { backgroundColor: cardBg, borderColor }]}>
                <View style={styles.modalHeader}>
                  <Text style={[styles.modalTitle, { color: inkText }]}>Seleccionar tipo de control</Text>
                  <Pressable onPress={() => setShowTypeSelectModal(false)}>
                    <Feather name="x" size={22} color={textMuted} />
                  </Pressable>
                </View>

                <ScrollView style={{ maxHeight: 380 }}>
                  {OFFICIAL_CHECKUP_TYPES.map((typeOption) => {
                    const isSelected = selectedType === typeOption;
                    return (
                      <Pressable
                        key={typeOption}
                        style={[
                          styles.modalOptionItem,
                          isSelected && { backgroundColor: inputBg },
                        ]}
                        onPress={() => {
                          setSelectedType(typeOption);
                          setShowTypeSelectModal(false);
                        }}
                      >
                        <Text
                          style={[
                            styles.modalOptionText,
                            { color: isSelected ? primaryBlue : inkText, fontWeight: isSelected ? '700' : '500' },
                          ]}
                        >
                          {typeOption}
                        </Text>
                        {isSelected ? <Feather name="check" size={18} color={primaryBlue} /> : null}
                      </Pressable>
                    );
                  })}
                </ScrollView>
              </View>
            </Pressable>
          </Modal>

          {/* Campo 3: Profesional */}
          <View style={styles.fieldGroup}>
            <Text style={[styles.fieldLabel, { color: inkText }]}>Profesional</Text>
            <View style={[styles.inputBox, { backgroundColor: inputBg, borderColor }]}>
              <TextInput
                testID="input-checkup-doctor"
                style={[styles.textInputFull, { color: inkText }]}
                value={doctorInput}
                onChangeText={setDoctorInput}
                placeholder="Dra. Salazar / Pediatra (Opcional)"
                placeholderTextColor={textMuted}
              />
            </View>
          </View>


          {/* Grid de 3 Columnas: Peso, Talla y Cefálico */}
          <View style={styles.grid3Col}>
            {/* Peso */}
            <View style={styles.fieldGroupFlex}>
              <Text style={[styles.fieldLabel, { color: inkText }]}>Peso</Text>
              <View style={[styles.inputBoxSmall, { backgroundColor: inputBg, borderColor }]}>
                <TextInput
                  testID="input-checkup-weight"
                  style={[styles.numericInput, { color: inkText }]}
                  keyboardType="decimal-pad"
                  value={weightInput}
                  onChangeText={setWeightInput}
                  placeholder="7,4"
                  placeholderTextColor={textMuted}
                />
                <Text style={[styles.unitText, { color: textMuted }]}>kg</Text>
              </View>
            </View>

            {/* Talla */}
            <View style={styles.fieldGroupFlex}>
              <Text style={[styles.fieldLabel, { color: inkText }]}>Talla</Text>
              <View style={[styles.inputBoxSmall, { backgroundColor: inputBg, borderColor }]}>
                <TextInput
                  testID="input-checkup-height"
                  style={[styles.numericInput, { color: inkText }]}
                  keyboardType="decimal-pad"
                  value={heightInput}
                  onChangeText={setHeightInput}
                  placeholder="67,5"
                  placeholderTextColor={textMuted}
                />
                <Text style={[styles.unitText, { color: textMuted }]}>cm</Text>
              </View>
            </View>

            {/* Cefálico */}
            <View style={styles.fieldGroupFlex}>
              <Text style={[styles.fieldLabel, { color: inkText }]}>Cefálico</Text>
              <View style={[styles.inputBoxSmall, { backgroundColor: inputBg, borderColor }]}>
                <TextInput
                  testID="input-checkup-head"
                  style={[styles.numericInput, { color: inkText }]}
                  keyboardType="decimal-pad"
                  value={headInput}
                  onChangeText={setHeadInput}
                  placeholder="42,5"
                  placeholderTextColor={textMuted}
                />
                <Text style={[styles.unitText, { color: textMuted }]}>cm</Text>
              </View>
            </View>
          </View>

          {/* Campo 4: Notas del control */}
          <View style={styles.fieldGroup}>
            <Text style={[styles.fieldLabel, { color: inkText }]}>Notas del control</Text>
            <View style={[styles.inputBoxMultiline, { backgroundColor: inputBg, borderColor }]}>
              <TextInput
                testID="input-checkup-notes"
                style={[styles.textInputFull, { color: inkText }]}
                value={notesInput}
                onChangeText={setNotesInput}
                multiline
                numberOfLines={3}
                placeholder="Indicaciones, observaciones…"
                placeholderTextColor={textMuted}
              />
            </View>
          </View>

          {/* Campo 5: Próximo control */}
          <View style={styles.fieldGroup}>
            <Text style={[styles.fieldLabel, { color: inkText }]}>Próximo control</Text>
            <Pressable
              testID="btn-select-next-date"
              style={[styles.inputBox, { backgroundColor: inputBg, borderColor }]}
              onPress={() => setShowNextDatePicker(true)}
            >
              <Text style={[styles.inputText, { color: inkText }]}>{formattedNextDate}</Text>
              <Svg viewBox="0 0 24 24" width={20} height={20} fill="none" stroke={primaryBlue} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <Rect x="3.4" y="5.2" width="17.2" height="15.4" rx="2.4" />
                <Path d="M3.4 10.1h17.2M8.2 3v4.2M15.8 3v4.2" />
              </Svg>
            </Pressable>
            <Text style={[styles.fieldHint, { color: textMuted }]}>Te avisaremos un día antes.</Text>

            {showNextDatePicker && (
              <CreciendoDatePickerModal
                visible={showNextDatePicker}
                value={nextAppDate}
                mode="date"
                title="Próximo Control"
                minimumDate={new Date()}
                onConfirm={(date) => {
                  setShowNextDatePicker(false);
                  setNextAppDate(date);
                }}
                onCancel={() => setShowNextDatePicker(false)}
                testID="next-checkup-date-picker"
              />
            )}
          </View>


          {/* Botón Guardar control */}
          <Pressable
            testID="btn-submit-checkup"
            style={[styles.btnPrimarySolid, { backgroundColor: primaryBlue }]}
            onPress={handleSave}
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <ActivityIndicator color="#0B0F17" />
            ) : (
              <Text style={styles.btnPrimarySolidText}>Guardar control</Text>
            )}
          </Pressable>
        </ScrollView>
      </View>
    );
  }

  // ==========================================
  // PANTALLA 1: CONTROLES (VISTA PRINCIPAL)
  // ==========================================
  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      {/* AppBar con Safe Area y Botón + */}
      <View style={[styles.appBar, { borderBottomColor: borderColor, paddingTop: safeTopPadding }]}>
        <View style={styles.appBarTitleGroup}>
          <Text style={[styles.appBarTitle, { color: inkText }]}>Controles</Text>
          <Text style={[styles.appBarSubtitle, { color: textMuted }]}>{childName}</Text>
        </View>
        <View style={styles.spacer} />
        {isLoading ? (
          <ActivityIndicator size="small" color={primaryBlue} style={{ marginRight: 8 }} />
        ) : null}
        <Pressable
          testID="btn-new-checkup"
          style={[styles.iconBtn, { backgroundColor: inputBg, borderColor }]}
          onPress={() => setViewMode('new')}
          accessibilityLabel="Registrar control"
        >
          <Svg viewBox="0 0 24 24" width={20} height={20} fill="none" stroke={primaryBlue} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <Path d="M12 5.2v13.6M5.2 12h13.6" />
          </Svg>
        </Pressable>
      </View>

      <ScrollView
        style={styles.scrollContent}
        contentContainerStyle={[styles.scrollInner, { paddingBottom: safeBottomPadding }]}
        showsVerticalScrollIndicator={false}
      >
        {/* Card Hero: Próximo control */}
        <View style={[styles.cardUpcoming, { backgroundColor: brandCardBg, borderColor: primaryBlue }]}>
          <View style={styles.cardHeaderRow}>
            <Svg viewBox="0 0 24 24" width={18} height={18} fill="none" stroke={primaryBlue} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <Rect x="3.4" y="5.2" width="17.2" height="15.4" rx="2.4" />
              <Path d="M3.4 10.1h17.2M8.2 3v4.2M15.8 3v4.2" />
            </Svg>
            <Text style={[styles.cardHeaderLabel, { color: primaryBlue }]}>Próximo control</Text>
          </View>

          <Text style={[styles.upcomingTitle, { color: inkText }]}>{recommendedUpcoming.title}</Text>
          <Text style={[styles.upcomingSub, { color: textMuted }]}>{recommendedUpcoming.subtitle}</Text>
          <View style={styles.upcomingButtonsRow}>
            {onScheduleReminder && <Pressable
              testID="btn-remind-checkup"
              disabled={reminderPending}
              accessibilityState={{ busy: reminderPending, disabled: reminderPending }}
              style={[
                styles.btnActionSm,
                { backgroundColor: isReminded ? '#0284C7' : inputBg },
              ]}
              onPress={async () => {
                if (!onScheduleReminder || reminderPending) return;
                setReminderPending(true);
                try {
                  const confirmed = await onScheduleReminder({ title: recommendedUpcoming.title, targetDate: nextAppDate });
                  setIsReminded(confirmed === true);
                } catch {
                  setIsReminded(false);
                  AppAlert.alert('No se pudo programar el aviso', 'Revisa los permisos e inténtalo de nuevo.');
                } finally { setReminderPending(false); }
              }}
            >
              <Text
                style={[
                  styles.btnActionSmText,
                  {
                    color: isReminded ? '#FFFFFF' : inkText,
                    fontWeight: isReminded ? '700' : '600',
                  },
                ]}
              >
                {isReminded ? '✓ Recordatorio activo' : 'Recordármelo'}
              </Text>
            </Pressable>}

            <Pressable
              style={[styles.btnActionSmOut, { borderColor }]}
              onPress={() => setViewMode('new')}
            >
              <Text style={[styles.btnActionSmText, { color: inkText }]}>Editar</Text>
            </Pressable>
          </View>
        </View>

        {/* Primer control: Nacimiento — solo título y subtítulo con fecha */}
        {childBirthDate && (
          <Pressable
            testID="card-birth-summary"
            style={[styles.cardBirthData, { backgroundColor: cardBg, borderColor }]}
            onPress={() => {
              setTimelineFilter('birth');
              setViewMode('timeline');
            }}
          >
            <View style={styles.cardHeaderRow}>
              <BirthStarSvgIcon size={18} color="#D97706" />
              <Text style={[styles.cardHeaderLabel, { color: '#D97706' }]}>Nacimiento de {childName}</Text>
            </View>
            <Text style={[styles.birthCardChildTitle, { color: inkText, marginTop: 2 }]}>
              {childName} nació el {childBirthDate}
            </Text>
          </Pressable>
        )}

        {/* Sección: Historial · X registros */}
        <View style={styles.sectionHeaderRow}>
          <Text style={[styles.sectionHeaderLabel, { color: textMuted }]}>
            Historial · {timelineEvents.length} registros
          </Text>
          <Pressable testID="btn-open-timeline" onPress={() => setViewMode('timeline')}>
            <Text style={[styles.timelineLinkText, { color: primaryBlue }]}>Ver línea de tiempo</Text>
          </Pressable>
        </View>

        {/* Lista de Registros del Historial (Vacunas, Crecimiento, Hitos, Nacimiento y Controles) */}
        {timelineEvents.length === 0 ? (
          <View style={[styles.emptyCard, { backgroundColor: cardBg, borderColor }]}>
            <CheckupStethoscopeIcon size={32} color={textMuted} />
            <Text style={[styles.emptyTitle, { color: inkText }]}>No hay registros en el historial</Text>
            <Text style={[styles.emptySub, { color: textMuted }]}>
              Usa el botón + arriba a la derecha para registrar el primer control de {childName}, o registra vacunas y medidas en sus pestañas.
            </Text>
          </View>
        ) : (
          <View style={[styles.rowsContainer, { backgroundColor: cardBg, borderColor }]}>
            {timelineEvents.map((item, idx) => (
              <Pressable
                key={item.id || idx}
                testID={`history-event-item-${idx}`}
                style={[
                  styles.rowItem,
                  idx < timelineEvents.length - 1 && { borderBottomColor: borderColor, borderBottomWidth: 1 },
                ]}
                onPress={() => setSelectedTimelineEvent(item)}
              >
                <View style={[styles.iconBox, { backgroundColor: item.nodeBg }]}>
                  {item.type === 'vaccine' ? (
                    <SyringeRotatedIcon size={18} color={item.nodeColor} />
                  ) : item.type === 'growth' ? (
                    <GrowthChartSvgIcon size={18} color={item.nodeColor} />
                  ) : item.type === 'birth' ? (
                    <BirthStarSvgIcon size={18} color={item.nodeColor} />
                  ) : item.type === 'milestone' ? (
                    <MilestoneSvgIcon size={18} color={item.nodeColor} />
                  ) : (
                    <CheckupStethoscopeIcon size={18} color={item.nodeColor} />
                  )}
                </View>

                <View style={styles.rowTextCol}>
                  <Text style={[styles.rowTitleText, { color: inkText }]}>{item.title}</Text>
                  <Text style={[styles.rowSubText, { color: textMuted }]} numberOfLines={1}>
                    {item.dateLabel} {item.yearLabel} · {item.subtitle}
                  </Text>
                </View>

                {item.badge ? (
                  <View style={[styles.eventBadge, { backgroundColor: item.nodeBg, marginRight: 4 }]}>
                    <Text style={[styles.eventBadgeText, { color: item.nodeColor }]}>{item.badge}</Text>
                  </View>
                ) : null}

                <Feather name="chevron-right" size={18} color={textMuted} />
              </Pressable>
            ))}
          </View>
        )}
      </ScrollView>

      {/* Modal de Detalle de Evento */}
      {selectedTimelineEvent && (
        <Modal
          visible={!!selectedTimelineEvent}
          transparent
          animationType="fade"
          onRequestClose={() => setSelectedTimelineEvent(null)}
        >
          <Pressable style={styles.modalBackdrop} onPress={() => setSelectedTimelineEvent(null)}>
            <Pressable
              style={[styles.detailModalCard, { backgroundColor: cardBg, borderColor }]}
              onPress={(e) => e.stopPropagation()}
            >
              <View style={styles.modalHeader}>
                <View style={styles.modalHeaderTitleRow}>
                  <View style={[styles.eventDetailIconBox, { backgroundColor: selectedTimelineEvent.nodeBg }]}>
                    {selectedTimelineEvent.type === 'birth' ? (
                      <BirthStarSvgIcon size={20} color={selectedTimelineEvent.nodeColor} />
                    ) : selectedTimelineEvent.type === 'growth' ? (
                      <GrowthChartSvgIcon size={20} color={selectedTimelineEvent.nodeColor} />
                    ) : selectedTimelineEvent.type === 'vaccine' ? (
                      <SyringeRotatedIcon size={20} color={selectedTimelineEvent.nodeColor} />
                    ) : selectedTimelineEvent.type === 'milestone' ? (
                      <MilestoneSvgIcon size={20} color={selectedTimelineEvent.nodeColor} />
                    ) : (
                      <CheckupStethoscopeIcon size={20} color={selectedTimelineEvent.nodeColor} />
                    )}
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.detailModalTitle, { color: inkText }]}>{selectedTimelineEvent.title}</Text>
                    <Text style={[styles.detailModalDate, { color: textMuted }]}>
                      {selectedTimelineEvent.dateLabel} {selectedTimelineEvent.yearLabel}
                    </Text>
                  </View>
                </View>
                <Pressable onPress={() => setSelectedTimelineEvent(null)} hitSlop={8}>
                  <Feather name="x" size={20} color={textMuted} />
                </Pressable>
              </View>

              {/* Métricas / Somatometría */}
              {(selectedTimelineEvent.weightKg || selectedTimelineEvent.heightCm || selectedTimelineEvent.headCm) && (
                <View style={[styles.detailMetricsGrid, { backgroundColor: inputBg, borderColor }]}>
                  {selectedTimelineEvent.weightKg ? (
                    <View style={styles.detailMetricCol}>
                      <Text style={[styles.detailMetricLabel, { color: textMuted }]}>Peso</Text>
                      <Text style={[styles.detailMetricValue, { color: inkText }]}>{selectedTimelineEvent.weightKg} kg</Text>
                    </View>
                  ) : null}
                  {selectedTimelineEvent.heightCm ? (
                    <View style={styles.detailMetricCol}>
                      <Text style={[styles.detailMetricLabel, { color: textMuted }]}>Talla</Text>
                      <Text style={[styles.detailMetricValue, { color: inkText }]}>{selectedTimelineEvent.heightCm} cm</Text>
                    </View>
                  ) : null}
                  {selectedTimelineEvent.headCm ? (
                    <View style={styles.detailMetricCol}>
                      <Text style={[styles.detailMetricLabel, { color: textMuted }]}>Cefálico</Text>
                      <Text style={[styles.detailMetricValue, { color: inkText }]}>{selectedTimelineEvent.headCm} cm</Text>
                    </View>
                  ) : null}
                </View>
              )}

              {selectedTimelineEvent.doctorName && (
                <View style={styles.detailInfoRow}>
                  <Feather name="user" size={16} color={primaryBlue} />
                  <Text style={[styles.detailInfoText, { color: inkText }]}>
                    Profesional: {selectedTimelineEvent.doctorName}
                  </Text>
                </View>
              )}

              {/* Observaciones y detalles */}
              <View style={[styles.detailNotesCard, { backgroundColor: inputBg, borderColor }]}>
                <Text style={[styles.detailNotesLabel, { color: textMuted }]}>Observaciones y detalles:</Text>
                <Text style={[styles.detailNotesText, { color: inkText }]}>
                  {selectedTimelineEvent.notes?.trim() || 'Sin observaciones'}
                </Text>
              </View>

              {selectedTimelineEvent.extraDetails && (
                <View style={styles.detailInfoRow}>
                  <Feather name="info" size={16} color={primaryBlue} />
                  <Text style={[styles.detailInfoText, { color: textMuted }]}>{selectedTimelineEvent.extraDetails}</Text>
                </View>
              )}

              <Pressable
                style={[styles.btnPrimarySolid, { backgroundColor: primaryBlue, marginTop: 14 }]}
                onPress={() => setSelectedTimelineEvent(null)}
              >
                <Text style={styles.btnPrimarySolidText}>Cerrar</Text>
              </Pressable>
            </Pressable>
          </Pressable>
        </Modal>
      )}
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
    width: 38,
    height: 38,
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
  cardUpcoming: {
    borderRadius: 18,
    borderWidth: 1.5,
    padding: 16,
    gap: 4,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  },
  cardHeaderLabel: {
    fontSize: 13,
    fontWeight: '800',
    letterSpacing: 0.4,
    textTransform: 'uppercase',
  },
  upcomingTitle: {
    fontSize: 16,
    fontWeight: '700',
  },
  upcomingSub: {
    fontSize: 13,
    marginTop: 2,
  },
  upcomingButtonsRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 12,
  },
  btnActionSm: {
    flex: 1,
    height: 38,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnActionSmOut: {
    flex: 1,
    height: 38,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnActionSmText: {
    fontSize: 13,
    fontWeight: '700',
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 6,
    marginBottom: -4,
    paddingHorizontal: 2,
  },
  sectionHeaderLabel: {
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 0.6,
    textTransform: 'uppercase',
  },
  timelineLinkText: {
    fontSize: 12,
    fontWeight: '700',
  },
  rowsContainer: {
    borderRadius: 16,
    borderWidth: 1,
    overflow: 'hidden',
  },
  rowItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 14,
    gap: 12,
  },
  iconBox: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowTextCol: {
    flex: 1,
    gap: 2,
  },
  rowTitleText: {
    fontSize: 14.5,
    fontWeight: '700',
  },
  rowSubText: {
    fontSize: 12,
  },
  pillDoneGrowth: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
    gap: 4,
  },
  dot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
  },
  pillDoneText: {
    fontSize: 10,
    fontWeight: '700',
  },
  subTag: {
    fontSize: 11,
    fontWeight: '600',
  },
  fieldGroup: {
    gap: 6,
  },
  fieldGroupFlex: {
    flex: 1,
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
  inputBoxSmall: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: 14,
    borderWidth: 1,
    paddingHorizontal: 10,
    height: 48,
  },
  inputBoxMultiline: {
    borderRadius: 14,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 10,
    minHeight: 70,
  },
  inputText: {
    fontSize: 15,
    fontWeight: '600',
  },
  textInputFull: {
    flex: 1,
    fontSize: 15,
    fontWeight: '500',
    paddingVertical: 0,
  },
  numericInput: {
    flex: 1,
    fontSize: 15,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
    paddingVertical: 0,
  },
  unitText: {
    fontSize: 12.5,
    fontWeight: '600',
  },
  fieldHint: {
    fontSize: 11.5,
    marginTop: 1,
  },
  cardFlatGrowthFeed: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    padding: 13,
    borderRadius: 14,
    borderLeftWidth: 3.5,
    borderLeftColor: '#10B981',
    borderWidth: 1,
    gap: 10,
  },
  growthFeedIconBox: {
    width: 24,
    height: 24,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  growthFeedText: {
    flex: 1,
    fontSize: 12.5,
    lineHeight: 18,
  },
  grid3Col: {
    flexDirection: 'row',
    gap: 8,
  },
  attachDocumentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 14,
    borderWidth: 1,
    gap: 12,
  },
  iconBoxSm: {
    width: 34,
    height: 34,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  attachTextCol: {
    flex: 1,
    gap: 2,
  },
  attachTitle: {
    fontSize: 13.5,
    fontWeight: '700',
  },
  attachSub: {
    fontSize: 11.5,
  },
  btnPrimarySolid: {
    height: 50,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 6,
  },
  btnPrimarySolidText: {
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
  timelineContainer: {
    paddingVertical: 6,
    gap: 16,
  },
  timelineRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  timelineWhenCol: {
    width: 52,
    alignItems: 'center',
    gap: 3,
  },
  timelineWhenDay: {
    fontSize: 13,
    fontWeight: '800',
    lineHeight: 16,
    textAlign: 'center',
  },
  timelineWhenYear: {
    fontSize: 11,
    fontWeight: '600',
    textAlign: 'center',
  },
  timelineNodeBox: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  timelineContentCol: {
    flex: 1,
    padding: 12,
    borderRadius: 14,
    borderWidth: 1,
    gap: 4,
  },
  timelineContentHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 6,
  },
  timelineTitle: {
    fontSize: 14,
    fontWeight: '700',
    flex: 1,
  },
  eventBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 999,
  },
  eventBadgeText: {
    fontSize: 10.5,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  timelineSub: {
    fontSize: 12,
    lineHeight: 16,
  },
  timelinePillsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 4,
  },
  metricPill: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  metricPillText: {
    fontSize: 11,
    fontWeight: '700',
  },
  filterBarContainer: {
    borderBottomWidth: 1,
    paddingVertical: 8,
  },
  filterRow: {
    paddingHorizontal: 16,
    gap: 8,
  },
  filterChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 10,
    borderWidth: 1,
  },
  filterChipText: {
    fontSize: 12,
  },
  detailModalCard: {
    width: '92%',
    maxWidth: 420,
    borderRadius: 20,
    borderWidth: 1,
    padding: 18,
    marginHorizontal: 'auto',
    marginBottom: 'auto',
    marginTop: 'auto',
    gap: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 8,
  },
  modalHeaderTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  eventDetailIconBox: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  detailModalTitle: {
    fontSize: 16,
    fontWeight: '800',
  },
  detailModalDate: {
    fontSize: 12,
  },
  detailMetricsGrid: {
    flexDirection: 'row',
    borderRadius: 12,
    borderWidth: 1,
    padding: 10,
    gap: 8,
    justifyContent: 'space-around',
  },
  detailMetricCol: {
    alignItems: 'center',
    gap: 2,
  },
  detailMetricLabel: {
    fontSize: 11,
    fontWeight: '600',
  },
  detailMetricValue: {
    fontSize: 14,
    fontWeight: '700',
  },
  detailInfoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  detailInfoText: {
    fontSize: 13,
    fontWeight: '500',
    flex: 1,
  },
  detailNotesCard: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 10,
    gap: 4,
  },
  detailNotesLabel: {
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  detailNotesText: {
    fontSize: 13,
    lineHeight: 18,
  },
  cardBirthData: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 14,
    gap: 8,
  },
  birthCardChildTitle: {
    fontSize: 14.5,
    fontWeight: '700',
  },
  birthChipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 2,
  },
  birthChip: {
    borderRadius: 10,
    borderWidth: 1,
    paddingHorizontal: 9,
    paddingVertical: 4,
    alignItems: 'center',
    gap: 1,
  },
  birthChipLabel: {
    fontSize: 10,
    fontWeight: '600',
  },
  birthChipValue: {
    fontSize: 12.5,
    fontWeight: '700',
  },
  birthCardFooter: {
    marginTop: 2,
    paddingTop: 6,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.05)',
  },
  birthCardFooterLink: {
    fontSize: 11.5,
    fontWeight: '700',
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.65)',
    justifyContent: 'center',
    padding: 16,
  },
  modalSheet: {
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    borderWidth: 1,
    padding: 16,
    paddingBottom: 32,
    gap: 8,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.08)',
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: '800',
  },
  modalOptionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 13,
    paddingHorizontal: 12,
    borderRadius: 10,
  },
  modalOptionText: {
    fontSize: 14.5,
  },
  emptyCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 24,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginVertical: 12,
  },
  emptyTitle: {
    fontSize: 15,
    fontWeight: '700',
  },
  emptySub: {
    fontSize: 12.5,
    textAlign: 'center',
    lineHeight: 18,
  },
});
