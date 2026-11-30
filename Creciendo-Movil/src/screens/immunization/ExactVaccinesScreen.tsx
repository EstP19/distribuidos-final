import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  TextInput,
  ActivityIndicator,
  Platform,
} from 'react-native';
import Svg, { Path, G, Rect, Circle } from 'react-native-svg';
import DateTimePicker, { type DateTimePickerEvent } from '@react-native-community/datetimepicker';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import { useCreciendoTheme } from '../../ui/semantic-theme';
import { CreciendoDatePickerModal } from '../../ui/date-time-picker-modal';

export interface VaccineScheduleItem {
  id: string;
  code: string;
  name: string;
  shortName: string;
  doseLabel: string;
  targetAgeMonths: number;
  ageGroup: string;
  ageWindowLabel: string;
  doseIndex: number;
  totalDoses: number;
  preventsDescription: string;
  relevantInfo: string;
  status: 'APPLIED' | 'DECLARED' | 'UPCOMING' | 'OVERDUE' | 'FUTURE';
  appliedDate?: string;
  lotNumber?: string;
  clinic?: string;
  notes?: string;
}

export interface ExactVaccinesScreenProps {
  projection?: React.ReactNode;
  childName?: string;
  childAgeMonths?: number;
  childBirthDate?: string;
  administrations?: any[];
  onSaveAdministration?: (data: {
    vaccineCode: string;
    vaccineName: string;
    doseLabel: string;
    administeredOn: string;
    lotNumber?: string;
    clinic?: string;
    notes?: string;
  }) => Promise<void>;
  isLoading?: boolean;
  historyStatus?: 'loading' | 'ready' | 'unavailable';
}

// Catálogo del Esquema Nacional PAI Colombia con descripciones pediátricas oficiales
const COLOMBIA_PAI_SCHEDULE: Omit<VaccineScheduleItem, 'status' | 'appliedDate' | 'lotNumber' | 'clinic' | 'notes'>[] = [
  // Recién nacido (0 meses)
  {
    id: 'co-bcg',
    code: 'CO-PAI-BCG',
    name: 'BCG',
    shortName: 'BCG',
    doseLabel: 'Única',
    targetAgeMonths: 0,
    ageGroup: 'Recién nacido',
    ageWindowLabel: 'Recién nacido',
    doseIndex: 1,
    totalDoses: 1,
    preventsDescription: 'Protege contra la tuberculosis meníngea y formas diseminadas graves en recién nacidos y lactantes.',
    relevantInfo: 'Es normal que se forme una pápula en el brazo que puede supurar y cicatrizar en 2 a 4 semanas. No frotar ni aplicar cremas.',
  },
  {
    id: 'co-hepb-rn',
    code: 'CO-PAI-HEPB-RN',
    name: 'Hepatitis B',
    shortName: 'Hepatitis B',
    doseLabel: 'Recién nacido',
    targetAgeMonths: 0,
    ageGroup: 'Recién nacido',
    ageWindowLabel: 'Primeras 12 horas',
    doseIndex: 1,
    totalDoses: 1,
    preventsDescription: 'Previene la transmisión perinatal del virus de la Hepatitis B, protegiendo el hígado del bebé.',
    relevantInfo: 'Debe administrarse idealmente en las primeras 12 a 24 horas de vida. Muy bien tolerada.',
  },

  // 2 meses
  {
    id: 'co-penta-1',
    code: 'CO-PAI-PENTA-1',
    name: 'Pentavalente',
    shortName: 'Pentavalente',
    doseLabel: '1.ª dosis',
    targetAgeMonths: 2,
    ageGroup: '2 meses',
    ageWindowLabel: '2 meses',
    doseIndex: 1,
    totalDoses: 3,
    preventsDescription: 'Inmuniza contra 5 enfermedades peligrosas: Difteria, Tos ferina, Tétanos, Hepatitis B y Haemophilus influenzae tipo b.',
    relevantInfo: 'Puede generar fiebre leve e irritabilidad durante las primeras 24-48 horas. Ropa fresca y lactancia a demanda.',
  },
  {
    id: 'co-polio-1',
    code: 'CO-PAI-POLIO-1',
    name: 'Polio',
    shortName: 'Polio',
    doseLabel: '1.ª dosis',
    targetAgeMonths: 2,
    ageGroup: '2 meses',
    ageWindowLabel: '2 meses',
    doseIndex: 1,
    totalDoses: 3,
    preventsDescription: 'Protege contra el poliovirus que causa la poliomielitis y parálisis flácida infantil.',
    relevantInfo: 'Actualmente se administra de forma inyectable inactivada (VIP) para máxima seguridad del lactante.',
  },
  {
    id: 'co-rota-1',
    code: 'CO-PAI-ROTA-1',
    name: 'Rotavirus',
    shortName: 'Rotavirus',
    doseLabel: '1.ª dosis',
    targetAgeMonths: 2,
    ageGroup: '2 meses',
    ageWindowLabel: '2 meses',
    doseIndex: 1,
    totalDoses: 2,
    preventsDescription: 'Previene diarreas graves y deshidratación severa causadas por la infección del rotavirus.',
    relevantInfo: 'Se aplica por vía oral (gotas). Se puede amamantar antes y después sin ninguna restricción.',
  },
  {
    id: 'co-neumo-1',
    code: 'CO-PAI-NEUMO-1',
    name: 'Neumococo',
    shortName: 'Neumococo',
    doseLabel: '1.ª dosis',
    targetAgeMonths: 2,
    ageGroup: '2 meses',
    ageWindowLabel: '2 meses',
    doseIndex: 1,
    totalDoses: 3,
    preventsDescription: 'Protege contra la neumonía, meningitis y otitis media causadas por la bacteria Streptococcus pneumoniae.',
    relevantInfo: 'Es común un dolor o enrojecimiento leve en la piernita durante las primeras 24 horas.',
  },

  // 4 meses
  {
    id: 'co-penta-2',
    code: 'CO-PAI-PENTA-2',
    name: 'Pentavalente',
    shortName: 'Pentavalente',
    doseLabel: '2.ª dosis',
    targetAgeMonths: 4,
    ageGroup: '4 meses',
    ageWindowLabel: '4 meses',
    doseIndex: 2,
    totalDoses: 3,
    preventsDescription: 'Segunda dosis protectora contra Difteria, Tos ferina, Tétanos, Hepatitis B e infecciones graves por Hib.',
    relevantInfo: 'Refuerza los anticuerpos generados a los 2 meses.',
  },
  {
    id: 'co-polio-2',
    code: 'CO-PAI-POLIO-2',
    name: 'Polio',
    shortName: 'Polio',
    doseLabel: '2.ª dosis',
    targetAgeMonths: 4,
    ageGroup: '4 meses',
    ageWindowLabel: '4 meses',
    doseIndex: 2,
    totalDoses: 3,
    preventsDescription: 'Segunda dosis inyectable contra el virus de la poliomielitis.',
    relevantInfo: 'Consolida la inmunidad contra la parálisis infantil.',
  },
  {
    id: 'co-rota-2',
    code: 'CO-PAI-ROTA-2',
    name: 'Rotavirus',
    shortName: 'Rotavirus',
    doseLabel: '2.ª dosis',
    targetAgeMonths: 4,
    ageGroup: '4 meses',
    ageWindowLabel: '4 meses',
    doseIndex: 2,
    totalDoses: 2,
    preventsDescription: 'Segunda dosis oral para completar la protección definitiva contra el rotavirus.',
    relevantInfo: 'Debe completarse antes de los 8 meses según el lineamiento nacional.',
  },
  {
    id: 'co-neumo-2',
    code: 'CO-PAI-NEUMO-2',
    name: 'Neumococo',
    shortName: 'Neumococo',
    doseLabel: '2.ª dosis',
    targetAgeMonths: 4,
    ageGroup: '4 meses',
    ageWindowLabel: '4 meses',
    doseIndex: 2,
    totalDoses: 3,
    preventsDescription: 'Segunda dosis de inmunización contra neumonías bacterianas y otitis.',
    relevantInfo: 'Protección pulmonar y cerebral continuada.',
  },

  // 6 meses
  {
    id: 'co-penta-3',
    code: 'CO-PAI-PENTA-3',
    name: 'Pentavalente',
    shortName: 'Pentavalente',
    doseLabel: '3.ª dosis',
    targetAgeMonths: 6,
    ageGroup: '6 meses',
    ageWindowLabel: '6 meses',
    doseIndex: 3,
    totalDoses: 3,
    preventsDescription: 'Tercera dosis que culmina el esquema primario del primer semestre contra 5 enfermedades graves.',
    relevantInfo: 'Cierra el ciclo primario y brinda protección sólida hasta el refuerzo del año y medio.',
  },
  {
    id: 'co-polio-3',
    code: 'CO-PAI-POLIO-3',
    name: 'Polio',
    shortName: 'Polio',
    doseLabel: '3.ª dosis',
    targetAgeMonths: 6,
    ageGroup: '6 meses',
    ageWindowLabel: '6 meses',
    doseIndex: 3,
    totalDoses: 3,
    preventsDescription: 'Tercera dosis del esquema primario contra poliomielitis.',
    relevantInfo: 'Cierre del esquema básico de lactante.',
  },

  // 6–8 meses
  {
    id: 'co-flu-1',
    code: 'CO-PAI-FLU-1',
    name: 'Influenza estacional',
    shortName: 'Influenza',
    doseLabel: '1.ª dosis',
    targetAgeMonths: 7,
    ageGroup: '6–8 meses',
    ageWindowLabel: 'Ventana 6–8 meses',
    doseIndex: 1,
    totalDoses: 2,
    preventsDescription: 'Protege contra el virus de la influenza, que en bebés y niños pequeños puede causar fiebre alta, complicaciones respiratorias y hospitalización. Se aplica cada año porque el virus cambia de temporada.',
    relevantInfo: 'La primera vez que se aplica en menores de 9 años se administran dos dosis separadas por al menos 4 semanas. Es normal que aparezca dolor leve en el sitio de aplicación durante 1 o 2 días.',
  },

  // 12 meses
  {
    id: 'co-srp-1',
    code: 'CO-PAI-SRP-1',
    name: 'Triple viral (SRP)',
    shortName: 'Triple viral (SRP)',
    doseLabel: '1.ª dosis',
    targetAgeMonths: 12,
    ageGroup: '12 meses',
    ageWindowLabel: 'A partir de los 12 meses',
    doseIndex: 1,
    totalDoses: 2,
    preventsDescription: 'Protege eficazmente contra el Sarampión, la Rubéola y las Paperas (Parotiditis).',
    relevantInfo: 'Entre el día 5 y 12 puede aparecer fiebre o sarpullido suave temporal no contagioso.',
  },
  {
    id: 'co-neumo-ref',
    code: 'CO-PAI-NEUMO-REF',
    name: 'Neumococo',
    shortName: 'Neumococo',
    doseLabel: 'Refuerzo',
    targetAgeMonths: 12,
    ageGroup: '12 meses',
    ageWindowLabel: '12 meses',
    doseIndex: 3,
    totalDoses: 3,
    preventsDescription: 'Dosis de refuerzo para consolidar la protección contra neumonías bacterianas y meningitis.',
    relevantInfo: 'Refuerzo clave al cumplir el primer año.',
  },
  {
    id: 'co-hepa',
    code: 'CO-PAI-HEPA',
    name: 'Hepatitis A',
    shortName: 'Hepatitis A',
    doseLabel: 'Dosis única',
    targetAgeMonths: 12,
    ageGroup: '12 meses',
    ageWindowLabel: '12 meses',
    doseIndex: 1,
    totalDoses: 1,
    preventsDescription: 'Previene la hepatitis A y las fallas hepáticas agudas transmitidas por alimentos o agua.',
    relevantInfo: 'Una sola dosis provee protección duradera.',
  },
  {
    id: 'co-vari-1',
    code: 'CO-PAI-VARI-1',
    name: 'Varicela',
    shortName: 'Varicela',
    doseLabel: '1.ª dosis',
    targetAgeMonths: 12,
    ageGroup: '12 meses',
    ageWindowLabel: 'A partir de los 12 meses',
    doseIndex: 1,
    totalDoses: 2,
    preventsDescription: 'Inmuniza contra el virus de la varicela zóster evitando lesiones cutáneas y complicaciones bacterianas.',
    relevantInfo: 'Puede generar febrícula leve una semana después.',
  },

  // 18 meses
  {
    id: 'co-fa',
    code: 'CO-PAI-FA',
    name: 'Fiebre amarilla',
    shortName: 'Fiebre amarilla',
    doseLabel: 'Dosis única',
    targetAgeMonths: 18,
    ageGroup: '18 meses',
    ageWindowLabel: 'Recomendada a los 18 meses',
    doseIndex: 1,
    totalDoses: 1,
    preventsDescription: 'Protege de por vida contra el virus de la fiebre amarilla transmitido por mosquitos.',
    relevantInfo: 'Fundamental en Colombia para ingreso a guarderías y viajes a zonas cálidas o selváticas.',
  },
  {
    id: 'co-dtp-ref1',
    code: 'CO-PAI-DTP-REF1',
    name: 'DPT',
    shortName: 'DPT',
    doseLabel: '1.er refuerzo',
    targetAgeMonths: 18,
    ageGroup: '18 meses',
    ageWindowLabel: '18 meses',
    doseIndex: 1,
    totalDoses: 2,
    preventsDescription: 'Primer refuerzo contra Difteria, Tétanos y Tos ferina.',
    relevantInfo: 'Consolida las defensas adquiridas en la etapa de lactante.',
  },
  {
    id: 'co-polio-ref1',
    code: 'CO-PAI-POLIO-REF1',
    name: 'Polio',
    shortName: 'Polio',
    doseLabel: '1.er refuerzo',
    targetAgeMonths: 18,
    ageGroup: '18 meses',
    ageWindowLabel: '18 meses',
    doseIndex: 1,
    totalDoses: 2,
    preventsDescription: 'Primer refuerzo contra el virus de la poliomielitis.',
    relevantInfo: 'Asegura inmunidad continua en los primeros años.',
  },
];

function useSafeInsets() {
  try {
    return useSafeAreaInsets();
  } catch {
    return { top: 0, bottom: 0, left: 0, right: 0 };
  }
}

// Icono SVG Jeringa rotada -45° (del HTML exacto de Claude)
function SyringeIcon({ size = 20, color = '#38BDF8' }: { size?: number; color?: string }) {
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

export function ExactVaccinesScreen({
  childName = 'Mi hijo/a',
  childAgeMonths = 0,
  childBirthDate = 'Fecha no registrada',
  administrations = [],
  onSaveAdministration,
  isLoading = false,
  historyStatus = 'ready',
  projection,
}: ExactVaccinesScreenProps): React.JSX.Element {
  const theme = useCreciendoTheme();
  const insets = useSafeInsets();

  // Mode: 'calendar' | 'detail' | 'new' | 'card'
  const [viewMode, setViewMode] = useState<'calendar' | 'detail' | 'new' | 'card'>('calendar');
  const [selectedVaccine, setSelectedVaccine] = useState<VaccineScheduleItem | null>(null);

  // Form states para registrar vacuna
  const [targetVaccineCode, setTargetVaccineCode] = useState<string>('CO-PAI-FLU-1');
  const [targetDoseLabel, setTargetDoseLabel] = useState<string>('1.ª dosis');
  const [targetVaccineName, setTargetVaccineName] = useState<string>('Influenza');
  const [administeredDate, setAdministeredDate] = useState<Date>(() => new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [clinicInput, setClinicInput] = useState('');
  const [notesInput, setNotesInput] = useState('');
  const [showMoreDetails, setShowMoreDetails] = useState(false);
  const [lotNumberInput, setLotNumberInput] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Color tokens
  const primaryBlue = '#38BDF8';
  const cardBg = theme.surface;
  const inputBg = theme.inputBackground;
  const borderColor = theme.cardBorder;
  const textMuted = theme.textMuted;
  const inkText = theme.textPrimary;

  // Status colors idénticos al prototipo
  const stDone = '#10B981';
  const stDoneBg = 'rgba(16, 185, 129, 0.12)';
  const stSoon = '#F59E0B';
  const stSoonBg = 'rgba(245, 158, 11, 0.12)';
  const stLate = '#EF4444';
  const stLateBg = 'rgba(239, 68, 68, 0.12)';
  const stFuture = '#64748B';
  const stFutureBg = 'rgba(100, 116, 139, 0.12)';

  // Safe area insets
  const safeTopPadding = Math.max(insets.top > 0 ? insets.top + 6 : 16, 20);
  const safeBottomPadding = (insets.bottom || 16) + 24;

  // Formatted date string en español
  const dateFormattedSpanish = useMemo(() => {
    const day = administeredDate.getDate();
    const month = administeredDate.toLocaleString('es-ES', { month: 'long' });
    const year = administeredDate.getFullYear();
    return `${day} de ${month} de ${year}`;
  }, [administeredDate]);

  // Cruzar catálogo PAI con administraciones REALES de Supabase
  const evaluatedSchedule = useMemo<VaccineScheduleItem[]>(() => {
    const adminMap = new Map<string, any>();
    for (const administration of administrations) {
      if (typeof administration.dose_label !== 'string' || !administration.dose_label) continue;
      const confirmed = administration.confirmation_status === 'confirmed';
      const guardianDeclaration = administration.confirmation_status === 'draft'
        && administration.provenance_type === 'guardian'
        && administration.declared_vaccine_code === administration.dose_label;
      if (!confirmed && !guardianDeclaration) continue;

      const key = administration.dose_label.toUpperCase();
      if (confirmed || adminMap.get(key)?.confirmation_status !== 'confirmed') adminMap.set(key, administration);
    }

    return COLOMBIA_PAI_SCHEDULE.map((item) => {
      const match = adminMap.get(item.code.toUpperCase());
      if (match) {
        const rawDate = match.administered_on || match.created_at;
        const civil=String(rawDate).slice(0,10).split('-').map(Number);
        const dateObj = new Date(civil[0],civil[1]-1,civil[2]);
        const day = dateObj.getDate();
        const monthName = dateObj.toLocaleString('es-ES', { month: 'short' });
        const year = dateObj.getFullYear();
        return {
          ...item,
          status: match.confirmation_status==='confirmed' ? 'APPLIED' : 'DECLARED',
          appliedDate: `${day} ${monthName} ${year}`,
          lotNumber: match.lot_number || undefined,
          clinic: match.provider_name || undefined,
          notes: match.guardian_notes || match.notes || undefined,
        };
      }

      // Si no está aplicada, evaluar según edad
      const diffMonths = item.targetAgeMonths - childAgeMonths;
      if (diffMonths <= 0 && childAgeMonths >= item.targetAgeMonths + 2) {
        return { ...item, status: 'OVERDUE' };
      } else if (diffMonths >= -1 && diffMonths <= 1) {
        return { ...item, status: 'UPCOMING' };
      } else {
        return { ...item, status: 'FUTURE' };
      }
    });
  }, [administrations, childAgeMonths]);

  // Contadores generales
  const totalDoses = evaluatedSchedule.length;
  const verifiedDoses = evaluatedSchedule.filter((dose) => dose.status === 'APPLIED').length;
  const declaredDoses = evaluatedSchedule.filter((dose) => dose.status === 'DECLARED').length;
  const registeredDoses = verifiedDoses + declaredDoses;
  const progressPercent = totalDoses > 0 ? Math.round((registeredDoses / totalDoses) * 100) : 0;
  const progressLabel = `${registeredDoses} de ${totalDoses} dosis registradas`;

  // Vacunas que requieren atención (Próximas y Pendientes)
  const attentionItems = useMemo(() => {
    return evaluatedSchedule.filter((v) => v.status === 'UPCOMING' || v.status === 'OVERDUE');
  }, [evaluatedSchedule]);

  // Grupos por edad
  const ageGroups = useMemo(() => {
    const groups = ['Recién nacido', '2 meses', '4 meses', '6 meses', '12 meses', '18 meses'];
    return groups
      .map((g) => ({
        name: g,
        items: evaluatedSchedule.filter((v) => v.ageGroup === g),
      }))
      .filter((g) => g.items.length > 0);
  }, [evaluatedSchedule]);

  const handleOpenDetail = (vaccine: VaccineScheduleItem) => {
    setSelectedVaccine(vaccine);
    setViewMode('detail');
  };

  const handleOpenRegisterFromDetail = () => {
    if (selectedVaccine) {
      setTargetVaccineCode(selectedVaccine.code);
      setTargetDoseLabel(selectedVaccine.doseLabel);
      setTargetVaccineName(selectedVaccine.shortName);
    }
    setClinicInput('');
    setNotesInput('');
    setLotNumberInput('');
    setShowMoreDetails(false);
    setErrorMessage(null);
    setViewMode('new');
  };

  const handleDateChange = (event: DateTimePickerEvent, date?: Date) => {
    if (Platform.OS === 'android') setShowDatePicker(false);
    if (event.type === 'dismissed') {
      setShowDatePicker(false);
      return;
    }
    if (date) setAdministeredDate(date);
  };

  const handleSave = async () => {
    setIsSubmitting(true);
    setErrorMessage(null);
    try {
      if (onSaveAdministration) {
        await onSaveAdministration({
          vaccineCode: targetVaccineCode,
          vaccineName: targetVaccineName,
          doseLabel: targetVaccineCode,
          administeredOn: [administeredDate.getFullYear(),String(administeredDate.getMonth()+1).padStart(2,'0'),String(administeredDate.getDate()).padStart(2,'0')].join('-'),
          lotNumber: lotNumberInput.trim() || undefined,
          clinic: clinicInput.trim() || undefined,
          notes: notesInput.trim() || undefined,
        });
      } else throw new Error('El guardado no está disponible.');
      setViewMode('card');
    } catch (err: any) {
      setErrorMessage(err?.message || 'Error guardando dosis en Supabase.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // ==========================================
  // PANTALLA 4: CARNÉ DIGITAL
  // ==========================================
  if (viewMode === 'card') {
    const appliedOnly = evaluatedSchedule.filter((v) => v.status === 'APPLIED'||v.status==='DECLARED');
    const pendingOnly = evaluatedSchedule.filter((v) => v.status !== 'APPLIED'&&v.status!=='DECLARED');

    return (
      <View style={[styles.container, { backgroundColor: theme.background }]}>
        <View style={[styles.appBar, { borderBottomColor: borderColor, paddingTop: safeTopPadding }]}>
          <Pressable
            testID="btn-back-card"
            style={styles.iconBtnGhost}
            onPress={() => setViewMode('calendar')}
            accessibilityLabel="Atrás"
          >
            <Svg viewBox="0 0 24 24" width={24} height={24} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <Path d="M15.5 5 8.5 12l7 7" stroke={primaryBlue} />
            </Svg>
          </Pressable>
          <View style={styles.appBarTitleGroup}>
            <Text style={[styles.appBarTitle, { color: inkText }]}>Carné digital</Text>
          </View>
          <View style={styles.spacer} />
        </View>

        <ScrollView
          style={styles.scrollContent}
          contentContainerStyle={[styles.scrollInner, { paddingBottom: safeBottomPadding }]}
          showsVerticalScrollIndicator={false}
        >
          {/* Card Hero Centrada */}
          <View style={[styles.cardHero, { backgroundColor: cardBg, borderColor }]}>
            <View style={[styles.emblemBadge, { backgroundColor: primaryBlue }]}>
              <Feather name="shield" size={26} color="#0B0F17" />
            </View>
            <Text style={[styles.heroName, { color: inkText }]}>{childName}</Text>
            <Text style={[styles.heroSubtitle, { color: textMuted }]}>
              Fecha de nacimiento: {childBirthDate} · Colombia
            </Text>
            <Text style={[styles.heroDateMono, { color: textMuted }]}>
              Historial de vacunación del perfil seleccionado
            </Text>
          </View>

          {/* Sección: Aplicadas */}
          <View style={styles.sectionHeaderWrap}>
            <Text style={[styles.sectionHeaderLabel, { color: textMuted }]}>
              Registros · {appliedOnly.length}
            </Text>
          </View>

          <View style={[styles.rowsContainer, { backgroundColor: cardBg, borderColor }]}>
            {appliedOnly.map((item, idx) => (
              <Pressable
                key={item.id}
                style={[
                  styles.rowItem,
                  idx < appliedOnly.length - 1 && { borderBottomColor: borderColor, borderBottomWidth: 1 },
                ]}
                onPress={() => handleOpenDetail(item)}
              >
                <View style={[styles.iconBox, { backgroundColor: stDoneBg }]}>
                  <Feather name="check" size={18} color={stDone} />
                </View>

                <View style={styles.rowTextCol}>
                  <Text style={[styles.rowTitleText, { color: inkText }]}>{item.shortName}</Text>
                  <Text style={[styles.rowSubText, { color: textMuted }]}>
                    {item.doseLabel} · {item.appliedDate || 'Registrada'}
                    {item.status==='DECLARED'?' · Declarada por el tutor · Pendiente de verificación':''}
                    {item.clinic ? ` · ${item.clinic}` : ''}
                  </Text>
                </View>

                <Feather name="chevron-right" size={18} color={textMuted} />
              </Pressable>
            ))}
          </View>

          {/* Sección: Pendientes y próximas */}
          <View style={[styles.sectionHeaderWrap, { marginTop: 10 }]}>
            <Text style={[styles.sectionHeaderLabel, { color: textMuted }]}>
              Pendientes y próximas · {pendingOnly.length}
            </Text>
          </View>

          <View style={[styles.rowsContainer, { backgroundColor: cardBg, borderColor }]}>
            {pendingOnly.slice(0, 4).map((item, idx) => {
              const isLate = item.status === 'OVERDUE';
              const icoColor = isLate ? stLate : stSoon;
              const icoBg = isLate ? stLateBg : stSoonBg;

              return (
                <Pressable
                  key={item.id}
                  style={[
                    styles.rowItem,
                    idx < Math.min(pendingOnly.length, 4) - 1 && { borderBottomColor: borderColor, borderBottomWidth: 1 },
                  ]}
                  onPress={() => handleOpenDetail(item)}
                >
                  <View style={[styles.iconBox, { backgroundColor: icoBg }]}>
                    <SyringeIcon size={18} color={icoColor} />
                  </View>

                  <View style={styles.rowTextCol}>
                    <Text style={[styles.rowTitleText, { color: inkText }]}>{item.shortName}</Text>
                    <Text style={[styles.rowSubText, { color: textMuted }]}>
                      {item.ageWindowLabel}
                    </Text>
                  </View>

                  <View style={[styles.pill, { backgroundColor: icoBg }]}>
                    <View style={[styles.dot, { backgroundColor: icoColor }]} />
                    <Text style={[styles.pillText, { color: icoColor }]}>
                      {isLate ? 'Pendiente' : 'Próxima'}
                    </Text>
                  </View>

                  <Feather name="chevron-right" size={18} color={textMuted} />
                </Pressable>
              );
            })}
          </View>

        </ScrollView>
      </View>
    );
  }

  // ==========================================
  // PANTALLA 2: FICHA DE VACUNA (DETAIL)
  // ==========================================
  if (viewMode === 'detail' && selectedVaccine) {
    const isApplied = selectedVaccine.status === 'APPLIED'||selectedVaccine.status==='DECLARED';
    const isSoon = selectedVaccine.status === 'UPCOMING';
    const isLate = selectedVaccine.status === 'OVERDUE';
    const statusBg = isApplied ? stDoneBg : isSoon ? stSoonBg : isLate ? stLateBg : stFutureBg;
    const statusColor = isApplied ? stDone : isSoon ? stSoon : isLate ? stLate : stFuture;

    return (
      <View style={[styles.container, { backgroundColor: theme.background }]}>
        <View style={[styles.appBar, { borderBottomColor: borderColor, paddingTop: safeTopPadding }]}>
          <Pressable
            testID="btn-back-detail"
            style={styles.iconBtnGhost}
            onPress={() => setViewMode('calendar')}
            accessibilityLabel="Atrás"
          >
            <Svg viewBox="0 0 24 24" width={24} height={24} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <Path d="M15.5 5 8.5 12l7 7" stroke={primaryBlue} />
            </Svg>
          </Pressable>
          <View style={styles.appBarTitleGroup}>
            <Text style={[styles.appBarTitle, { color: inkText }]}>{selectedVaccine.shortName}</Text>
          </View>
          <View style={styles.spacer} />
        </View>

        <ScrollView
          style={styles.scrollContent}
          contentContainerStyle={[styles.scrollInner, { paddingBottom: safeBottomPadding }]}
          showsVerticalScrollIndicator={false}
        >
          {/* Header con Icono Grande 52x52 y Pill */}
          <View style={styles.detailHeaderTopRow}>
            <View style={[styles.detailLargeIconBox, { backgroundColor: statusBg }]}>
              {isApplied ? (
                <Feather name="check" size={24} color={stDone} />
              ) : (
                <SyringeIcon size={24} color={statusColor} />
              )}
            </View>
            <View style={styles.detailHeaderMeta}>
              <Text style={[styles.detailBigTitle, { color: inkText }]}>{selectedVaccine.name}</Text>
              <View style={[styles.pill, { backgroundColor: statusBg, alignSelf: 'flex-start', marginTop: 3 }]}>
                <View style={[styles.dot, { backgroundColor: statusColor }]} />
                <Text style={[styles.pillText, { color: statusColor }]}>
                  {isApplied
                    ? `${selectedVaccine.status==='DECLARED'?'Declarada por el tutor · Pendiente de verificación':'Aplicada'} · ${selectedVaccine.appliedDate}`
                    : isSoon
                    ? 'Próxima'
                    : isLate
                    ? 'Pendiente'
                    : 'Futura'}
                </Text>
              </View>
            </View>
          </View>

          {/* Card: ¿Qué previene? */}
          <View style={[styles.card, { backgroundColor: cardBg, borderColor }]}>
            <View style={styles.cardHeaderRow}>
              <Svg viewBox="0 0 24 24" width={20} height={20} fill="none" stroke={primaryBlue} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <Path d="M12 3 19.4 6v6.1c0 4.5-3 7.8-7.4 9.4-4.4-1.6-7.4-4.9-7.4-9.4V6z" />
                <Path d="M9.2 12.1l2 2 3.6-3.8" />
              </Svg>
              <Text style={[styles.cardHeaderLabel, { color: inkText }]}>¿Qué previene?</Text>
            </View>
            <Text style={[styles.cardParagraph, { color: textMuted }]}>
              {selectedVaccine.preventsDescription}
            </Text>
          </View>

          {/* Grid de 2 Cards: Edad recomendada & Dosis */}
          <View style={styles.grid2Col}>
            <View style={[styles.gridCard, { backgroundColor: cardBg, borderColor }]}>
              <Text style={[styles.miniLabelMono, { color: textMuted }]}>EDAD RECOMENDADA</Text>
              <Text style={[styles.gridValueText, { color: inkText }]}>{selectedVaccine.ageGroup}</Text>
            </View>

            <View style={[styles.gridCard, { backgroundColor: cardBg, borderColor }]}>
              <Text style={[styles.miniLabelMono, { color: textMuted }]}>DOSIS</Text>
              <View style={styles.dosesIndicatorRow}>
                {Array.from({ length: selectedVaccine.totalDoses }).map((_, i) => (
                  <View
                    key={i}
                    style={[
                      styles.doseCircle,
                      i < selectedVaccine.doseIndex
                        ? { backgroundColor: isApplied ? stDone : stSoon }
                        : { borderColor, borderWidth: 1.8 },
                    ]}
                  />
                ))}
                <Text style={[styles.doseFractionText, { color: textMuted }]}>
                  {selectedVaccine.doseIndex} de {selectedVaccine.totalDoses}
                </Text>
              </View>
            </View>
          </View>

          {/* Card: Información relevante */}
          <View style={[styles.card, { backgroundColor: cardBg, borderColor }]}>
            <View style={styles.cardHeaderRow}>
              <Svg viewBox="0 0 24 24" width={20} height={20} fill="none" stroke={primaryBlue} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <Circle cx="12" cy="12" r="8.6" />
                <Path d="M12 11.2v5.4M12 7.9v.6" />
              </Svg>
              <Text style={[styles.cardHeaderLabel, { color: inkText }]}>Información relevante</Text>
            </View>
            <Text style={[styles.cardParagraph, { color: textMuted }]}>
              {selectedVaccine.relevantInfo}
            </Text>
          </View>

          {/* Botón Principal: Registrar como aplicada */}
          {!isApplied ? (
            <Pressable
              testID="btn-apply-from-detail"
              style={[styles.btnPrimarySolid, { backgroundColor: primaryBlue }]}
              onPress={handleOpenRegisterFromDetail}
            >
              <Svg viewBox="0 0 24 24" width={20} height={20} fill="none" stroke="#0B0F17" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <Path d="M5 12.4 9.6 17 19 7" />
              </Svg>
              <Text style={styles.btnPrimarySolidText}>Registrar como aplicada</Text>
            </Pressable>
          ) : (
            <Pressable
              style={[styles.btnSecondary, { backgroundColor: inputBg, borderColor }]}
              onPress={() => setViewMode('card')}
            >
              <Text style={[styles.btnSecondaryText, { color: primaryBlue }]}>Ver en carné digital</Text>
            </Pressable>
          )}

          {/* Nota Legal */}
          <Text style={[styles.legalNote, { color: textMuted }]}>
            Contenido educativo validado por el equipo médico de Creciendo. Ante cualquier duda, consulta con tu pediatra.
          </Text>
        </ScrollView>
      </View>
    );
  }

  // ==========================================
  // PANTALLA 3: REGISTRAR VACUNA
  // ==========================================
  if (viewMode === 'new') {
    return (
      <View style={[styles.container, { backgroundColor: theme.background }]}>
        <View style={[styles.appBar, { borderBottomColor: borderColor, paddingTop: safeTopPadding }]}>
          <Pressable
            testID="btn-back-new"
            style={styles.iconBtnGhost}
            onPress={() => (selectedVaccine ? setViewMode('detail') : setViewMode('calendar'))}
            accessibilityLabel="Atrás"
          >
            <Svg viewBox="0 0 24 24" width={24} height={24} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <Path d="M15.5 5 8.5 12l7 7" stroke={primaryBlue} />
            </Svg>
          </Pressable>
          <View style={styles.appBarTitleGroup}>
            <Text style={[styles.appBarTitle, { color: inkText }]}>Registrar vacuna</Text>
            <Text style={[styles.appBarSubtitle, { color: textMuted }]}>
              {targetVaccineName} · {targetDoseLabel}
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

          {/* Campo 1: Fecha de aplicación * */}
          <View style={styles.fieldGroup}>
            <Text style={[styles.fieldLabel, { color: inkText }]}>Fecha de aplicación *</Text>
            <Pressable
              testID="btn-select-vax-date"
              style={[styles.inputBox, { backgroundColor: inputBg, borderColor }]}
              onPress={() => setShowDatePicker(true)}
            >
              <Text style={[styles.inputText, { color: inkText }]}>{dateFormattedSpanish}</Text>
              <Svg viewBox="0 0 24 24" width={20} height={20} fill="none" stroke={primaryBlue} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <Rect x="3.4" y="5.2" width="17.2" height="15.4" rx="2.4" />
                <Path d="M3.4 10.1h17.2M8.2 3v4.2M15.8 3v4.2" />
              </Svg>
            </Pressable>
            <Text style={[styles.fieldHint, { color: textMuted }]}>Precargado con la fecha de hoy.</Text>

            {showDatePicker && (
              <CreciendoDatePickerModal
                visible={showDatePicker}
                value={administeredDate}
                mode="date"
                title="Fecha de Vacunación"
                maximumDate={new Date()}
                onConfirm={(date) => {
                  setShowDatePicker(false);
                  setAdministeredDate(date);
                }}
                onCancel={() => setShowDatePicker(false)}
                testID="vax-date-picker"
              />
            )}
          </View>

          {/* Campo 2: Lugar de aplicación */}
          <View style={styles.fieldGroup}>
            <Text style={[styles.fieldLabel, { color: inkText }]}>Lugar de aplicación</Text>
            <View style={[styles.inputBox, { backgroundColor: inputBg, borderColor }]}>
              <TextInput
                testID="input-vax-clinic"
                style={[styles.textInputFull, { color: inkText }]}
                value={clinicInput}
                onChangeText={setClinicInput}
                placeholder="IPS, EPS o consultorio"
                placeholderTextColor={textMuted}
              />
            </View>
          </View>

          {/* Campo 3: Observaciones */}
          <View style={styles.fieldGroup}>
            <Text style={[styles.fieldLabel, { color: inkText }]}>Observaciones</Text>
            <View style={[styles.inputBoxMultiline, { backgroundColor: inputBg, borderColor }]}>
              <TextInput
                testID="input-vax-notes"
                style={[styles.textInputFull, { color: inkText }]}
                value={notesInput}
                onChangeText={setNotesInput}
                multiline
                numberOfLines={3}
                placeholder="Reacción, indicaciones del personal de salud…"
                placeholderTextColor={textMuted}
              />
            </View>
          </View>


          {/* Acordeón / Fila: Más detalles */}
          <Pressable
            style={[styles.moreDetailsCard, { backgroundColor: cardBg, borderColor }]}
            onPress={() => setShowMoreDetails(!showMoreDetails)}
          >
            <View style={[styles.iconBoxSm, { backgroundColor: inputBg }]}>
              <Feather name="plus" size={18} color={textMuted} />
            </View>
            <View style={styles.moreDetailsTextCol}>
              <Text style={[styles.moreDetailsTitle, { color: inkText }]}>Más detalles</Text>
              <Text style={[styles.moreDetailsSub, { color: textMuted }]}>Nombre comercial y lote (opcional)</Text>
            </View>
            <Feather name={showMoreDetails ? 'chevron-up' : 'chevron-right'} size={18} color={textMuted} />
          </Pressable>

          {showMoreDetails ? (
            <View style={styles.fieldGroup}>
              <Text style={[styles.fieldLabel, { color: inkText }]}>Número de lote</Text>
              <View style={[styles.inputBox, { backgroundColor: inputBg, borderColor }]}>
                <TextInput
                  testID="input-vax-lot"
                  style={[styles.textInputFull, { color: inkText }]}
                  value={lotNumberInput}
                  onChangeText={setLotNumberInput}
                  placeholder="Ej: LOTE-8942A"
                  placeholderTextColor={textMuted}
                />
              </View>
            </View>
          ) : null}

          {/* Botón Guardar vacuna */}
          <Text style={{color:textMuted,marginBottom:12}}>Se guardará como declaración del tutor, pendiente de verificación.</Text>
          <Pressable
            testID="btn-submit-vax"
            style={[styles.btnPrimarySolid, { backgroundColor: primaryBlue }]}
            onPress={handleSave}
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <ActivityIndicator color="#0B0F17" />
            ) : (
              <Text style={styles.btnPrimarySolidText}>Guardar vacuna</Text>
            )}
          </Pressable>
        </ScrollView>
      </View>
    );
  }

  // ==========================================
  // PANTALLA 1: CALENDARIO DE VACUNAS
  // ==========================================
  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      {/* AppBar con Safe Area */}
      <View style={[styles.appBar, { borderBottomColor: borderColor, paddingTop: safeTopPadding }]}>
        <View style={styles.appBarTitleGroup}>
          <Text style={[styles.appBarTitle, { color: inkText }]}>Vacunas</Text>
          <Text style={[styles.appBarSubtitle, { color: textMuted }]}>
            Esquema Colombia · {childName}
          </Text>
        </View>
        <View style={styles.spacer} />
        {isLoading ? (
          <ActivityIndicator size="small" color={primaryBlue} style={{ marginRight: 8 }} />
        ) : null}
        <Pressable
          testID="btn-open-card"
          style={[styles.iconBtn, { backgroundColor: inputBg, borderColor }]}
          onPress={() => setViewMode('card')}
          accessibilityLabel="Carné digital"
        >
          <Svg viewBox="0 0 24 24" width={22} height={22} fill="none" stroke={primaryBlue} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <Path d="M13.6 3.2H6.9a1.6 1.6 0 0 0-1.6 1.6v14.4a1.6 1.6 0 0 0 1.6 1.6h10.2a1.6 1.6 0 0 0 1.6-1.6V8.2z" />
            <Path d="M13.6 3.2v5h5.1" />
            <Path d="M8.6 13h6.8M8.6 16.4h4.4" />
          </Svg>
        </Pressable>
      </View>

      <ScrollView
        style={styles.scrollContent}
        contentContainerStyle={[styles.scrollInner, { paddingBottom: safeBottomPadding }]}
        showsVerticalScrollIndicator={false}
      >
        {projection}
        <View style={[styles.cardFlat, { backgroundColor: cardBg, borderColor }]}>
          {historyStatus === 'ready' ? (
            <>
              <View style={styles.progressHeaderRow}>
                <Text style={[styles.progressTitle, { color: inkText }]}>{progressLabel}</Text>
                <Text style={[styles.progressPercentText, { color: textMuted }]}>{progressPercent}%</Text>
              </View>
              <View
                accessibilityRole="progressbar"
                accessibilityLabel={progressLabel}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={progressPercent}
                style={[styles.progressBarTrack, { backgroundColor: inputBg }]}
              >
                <View style={[styles.progressBarFill, { width: `${progressPercent}%`, backgroundColor: primaryBlue }]} />
              </View>
              <Text style={{ color: textMuted, marginTop: 8 }}>
                {`${verifiedDoses} ${verifiedDoses === 1 ? 'verificada' : 'verificadas'} · ${declaredDoses} ${declaredDoses === 1 ? 'pendiente' : 'pendientes'} de verificación`}
              </Text>
            </>
          ) : (
            <Text accessibilityLiveRegion="polite" style={[styles.progressTitle, { color: inkText }]}>
              {historyStatus === 'loading' ? 'Consultando el historial de vacunas…' : 'Avance del registro no disponible'}
            </Text>
          )}
        </View>

        {/* Sección: Requieren atención */}
        {attentionItems.length > 0 ? (
          <>
            <View style={styles.sectionHeaderWrap}>
              <Text style={[styles.sectionHeaderLabel, { color: textMuted }]}>Requieren atención</Text>
            </View>
            <View style={[styles.rowsContainer, { backgroundColor: cardBg, borderColor }]}>
              {attentionItems.map((item, idx) => {
                const isLate = item.status === 'OVERDUE';
                const icoColor = isLate ? stLate : stSoon;
                const icoBg = isLate ? stLateBg : stSoonBg;

                return (
                  <Pressable
                    key={item.id}
                    style={[
                      styles.rowItem,
                      idx < attentionItems.length - 1 && { borderBottomColor: borderColor, borderBottomWidth: 1 },
                    ]}
                    onPress={() => handleOpenDetail(item)}
                  >
                    <View style={[styles.iconBox, { backgroundColor: icoBg }]}>
                      <SyringeIcon size={18} color={icoColor} />
                    </View>

                    <View style={styles.rowTextCol}>
                      <Text style={[styles.rowTitleText, { color: inkText }]}>{item.name}</Text>
                      <Text style={[styles.rowSubText, { color: textMuted }]}>
                        {isLate ? `Debió aplicarse a los ${item.ageGroup}` : `${item.ageGroup} · ${item.doseLabel}`}
                      </Text>
                    </View>

                    <View style={[styles.pill, { backgroundColor: icoBg }]}>
                      <View style={[styles.dot, { backgroundColor: icoColor }]} />
                      <Text style={[styles.pillText, { color: icoColor }]}>
                        {isLate ? 'Pendiente' : 'Próxima'}
                      </Text>
                    </View>

                    <Feather name="chevron-right" size={18} color={textMuted} />
                  </Pressable>
                );
              })}
            </View>
          </>
        ) : null}

        {/* Grupos por Edad */}
        {ageGroups.map((group) => (
          <React.Fragment key={group.name}>
            <View style={styles.sectionHeaderWrap}>
              <Text style={[styles.sectionHeaderLabel, { color: textMuted }]}>{group.name}</Text>
            </View>

            <View style={[styles.rowsContainer, { backgroundColor: cardBg, borderColor }]}>
              {group.items.map((item, idx) => {
                const isDone = item.status === 'APPLIED'||item.status==='DECLARED';
                const isSoon = item.status === 'UPCOMING';
                const isLate = item.status === 'OVERDUE';

                const icoColor = isDone ? stDone : isSoon ? stSoon : isLate ? stLate : stFuture;
                const icoBg = isDone ? stDoneBg : isSoon ? stSoonBg : isLate ? stLateBg : stFutureBg;

                return (
                  <Pressable
                    key={item.id}
                    style={[
                      styles.rowItem,
                      idx < group.items.length - 1 && { borderBottomColor: borderColor, borderBottomWidth: 1 },
                    ]}
                    onPress={() => handleOpenDetail(item)}
                  >
                    <View style={[styles.iconBox, { backgroundColor: icoBg }]}>
                      {isDone ? (
                        <Feather name="check" size={18} color={stDone} />
                      ) : (
                        <SyringeIcon size={18} color={icoColor} />
                      )}
                    </View>

                    <View style={styles.rowTextCol}>
                      <Text style={[styles.rowTitleText, { color: inkText }]}>{item.name}</Text>
                      <Text style={[styles.rowSubText, { color: textMuted }]}>
                        {isDone
                          ? `${item.doseLabel} · ${item.appliedDate || 'Registrada'}`
                          : `${item.doseLabel} · a partir de los ${group.name}`}
                      </Text>
                    </View>

                    <View style={[styles.pill, { backgroundColor: icoBg }]}>
                      <View style={[styles.dot, { backgroundColor: icoColor }]} />
                      <Text style={[styles.pillText, { color: icoColor }]}>
                        {item.status==='DECLARED' ? 'Declarada · Por verificar' : isDone ? 'Aplicada' : isSoon ? 'Próxima' : isLate ? 'Pendiente' : 'Futura'}
                      </Text>
                    </View>

                    <Feather name="chevron-right" size={18} color={textMuted} />
                  </Pressable>
                );
              })}
            </View>
          </React.Fragment>
        ))}

        {/* Nota Legal */}
        <Text style={[styles.legalNote, { color: textMuted }]}>
          Este calendario es orientativo y sigue el esquema nacional vigente. Consulta siempre con el personal de salud que atiende a tu hija.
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
    gap: 10,
  },
  cardFlat: {
    borderRadius: 18,
    borderWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  progressHeaderRow: {
    flexDirection: 'row',
    columnGap: 8,
    justifyContent: 'space-between',
    alignItems: 'baseline',
    marginBottom: 8,
  },
  progressTitle: {
    flexShrink: 1,
    fontSize: 14.5,
    fontWeight: '700',
  },
  progressPercentText: {
    fontSize: 13,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
  },
  progressBarTrack: {
    height: 8,
    borderRadius: 999,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 999,
  },
  sectionHeaderWrap: {
    marginTop: 4,
    marginBottom: -4,
    paddingHorizontal: 2,
  },
  sectionHeaderLabel: {
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 0.6,
    textTransform: 'uppercase',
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
    width: 36,
    height: 36,
    borderRadius: 10,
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
    lineHeight: 16,
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 3.5,
    borderRadius: 999,
    gap: 5,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  pillText: {
    fontSize: 11,
    fontWeight: '700',
  },
  legalNote: {
    fontSize: 11,
    lineHeight: 16,
    marginTop: 6,
    paddingHorizontal: 2,
  },
  detailHeaderTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 4,
  },
  detailLargeIconBox: {
    width: 52,
    height: 52,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  detailHeaderMeta: {
    flex: 1,
    gap: 2,
  },
  detailBigTitle: {
    fontSize: 21,
    fontWeight: '800',
  },
  card: {
    borderRadius: 18,
    borderWidth: 1,
    padding: 16,
    gap: 10,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  cardHeaderLabel: {
    fontSize: 14.5,
    fontWeight: '700',
  },
  cardParagraph: {
    fontSize: 14,
    lineHeight: 21,
  },
  grid2Col: {
    flexDirection: 'row',
    gap: 10,
  },
  gridCard: {
    flex: 1,
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
    gap: 6,
  },
  miniLabelMono: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.8,
  },
  gridValueText: {
    fontSize: 14.5,
    fontWeight: '700',
  },
  dosesIndicatorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 2,
  },
  doseCircle: {
    width: 14,
    height: 14,
    borderRadius: 7,
  },
  doseFractionText: {
    fontSize: 12,
    marginLeft: 4,
    fontWeight: '600',
  },
  btnPrimarySolid: {
    height: 50,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 8,
    marginTop: 6,
  },
  btnPrimarySolidText: {
    color: '#0B0F17',
    fontSize: 15,
    fontWeight: '800',
  },
  btnSecondary: {
    height: 50,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    borderWidth: 1,
    gap: 8,
    marginTop: 6,
  },
  btnSecondaryText: {
    fontSize: 14.5,
    fontWeight: '700',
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
  inputBoxMultiline: {
    borderRadius: 14,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 10,
    minHeight: 78,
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
  fieldHint: {
    fontSize: 11.5,
    marginTop: 1,
  },
  moreDetailsCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 14,
    borderWidth: 1,
    gap: 12,
  },
  iconBoxSm: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  moreDetailsTextCol: {
    flex: 1,
    gap: 2,
  },
  moreDetailsTitle: {
    fontSize: 13.5,
    fontWeight: '700',
  },
  moreDetailsSub: {
    fontSize: 11.5,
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
  cardHero: {
    borderRadius: 18,
    borderWidth: 1,
    padding: 20,
    alignItems: 'center',
    gap: 4,
  },
  emblemBadge: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  heroName: {
    fontSize: 21,
    fontWeight: '800',
  },
  heroSubtitle: {
    fontSize: 13,
  },
  heroDateMono: {
    fontSize: 11,
    fontVariant: ['tabular-nums'],
    marginTop: 4,
  },
});
