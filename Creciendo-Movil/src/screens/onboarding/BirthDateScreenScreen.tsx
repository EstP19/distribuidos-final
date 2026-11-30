import React, { useState } from 'react';
import DateTimePicker, { type DateTimePickerEvent } from '@react-native-community/datetimepicker';
import { Feather } from '@expo/vector-icons';
import { Platform, Pressable, StyleSheet, View as RNView } from 'react-native';
import { CreciendoDatePickerModal, Input, Text, useCreciendoTheme } from '../../ui';
import { OnboardingScreenFrame } from '../../modules/onboarding/components/OnboardingScreenFrame';

export interface BirthDateScreenScreenProps {
  step?: number;
  progressPercent?: number;
  initialBirthDate?: string;
  initialTimeOfBirth?: string;
  initialBirthTimeZone?: string;
  fallbackBirthTimeZone?: string;
  initialBirthWeightGrams?: number | null;
  initialBirthLengthCm?: number | null;
  initialBirthHeadCircumferenceCm?: number | null;
  onSubmitBirthMeasurements?: (value: { birthLengthCm: number | null; birthHeadCircumferenceCm: number | null }) => void;
  onSubmitBirthDate?: (birthDate: string, timeOfBirth: string | null, birthTimeZone: string | null, birthWeightGrams: number | null) => void;
  onContinue?: () => void;
  onBack?: () => void;
}

export function parseLocalDateValue(value: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value.trim());
  if (!match) return null;

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(year, month - 1, day);

  return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day
    ? date
    : null;
}

export function formatLocalDate(value: Date): string {
  const year = value.getFullYear().toString().padStart(4, '0');
  const month = (value.getMonth() + 1).toString().padStart(2, '0');
  const day = value.getDate().toString().padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function formatLocalTime(value: Date): string {
  const hours = value.getHours().toString().padStart(2, '0');
  const minutes = value.getMinutes().toString().padStart(2, '0');
  return `${hours}:${minutes}`;
}

function parseLocalTimeValue(value: string): Date | null {
  const match = /^(\d{2}):(\d{2})$/.exec(value.trim());
  if (!match) return null;

  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  if (hours > 23 || minutes > 59) return null;

  const date = new Date();
  date.setHours(hours, minutes, 0, 0);
  return date;
}

export const BirthDateScreenScreen: React.FC<BirthDateScreenScreenProps> = ({
  step = 3,
  progressPercent = 55,
  initialBirthDate = '',
  initialTimeOfBirth = '',
  initialBirthTimeZone = '',
  fallbackBirthTimeZone = '',
  initialBirthWeightGrams = null,
  initialBirthLengthCm = null,
  initialBirthHeadCircumferenceCm = null,
  onSubmitBirthMeasurements,
  onSubmitBirthDate,
  onContinue = () => {},
  onBack,
}) => {
  const theme = useCreciendoTheme();
  const [birthDate, setBirthDate] = useState(initialBirthDate);
  const [timeOfBirth, setTimeOfBirth] = useState(initialTimeOfBirth);
  const birthTimeZone = initialBirthTimeZone || fallbackBirthTimeZone;
  const [birthWeight, setBirthWeight] = useState(initialBirthWeightGrams === null ? '' : String(initialBirthWeightGrams));
  const [birthLength, setBirthLength] = useState(initialBirthLengthCm === null ? '' : String(initialBirthLengthCm));
  const [birthHead, setBirthHead] = useState(initialBirthHeadCircumferenceCm === null ? '' : String(initialBirthHeadCircumferenceCm));
  const [error, setError] = useState<string | null>(null);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);

  const datePickerValue = parseLocalDateValue(birthDate) ?? new Date();
  const timePickerValue = parseLocalTimeValue(timeOfBirth) ?? new Date();

  const handleDateChange = (event: DateTimePickerEvent, value?: Date) => {
    setShowDatePicker(false);
    if (event.type === 'dismissed' || !value) return;

    setBirthDate(formatLocalDate(value));
    if (error) setError(null);
  };

  const handleTimeChange = (event: DateTimePickerEvent, value?: Date) => {
    setShowTimePicker(false);
    if (event.type === 'dismissed' || !value) return;

    setTimeOfBirth(formatLocalTime(value));
    if (error) setError(null);
  };

  const handleSubmit = () => {
    const regex = /^\d{4}-\d{2}-\d{2}$/;
    if (!regex.test(birthDate.trim())) {
      setError('Formato inválido. Usa el formato AAAA-MM-DD (Ej. 2024-03-15).');
      return;
    }

    const date = parseLocalDateValue(birthDate);
    if (!date || date > new Date()) {
      setError('La fecha de nacimiento no puede ser futura o inválida.');
      return;
    }

    const normalizedTime = timeOfBirth.trim();
    if (normalizedTime && !/^(?:[01]\d|2[0-3]):[0-5]\d(?::[0-5]\d)?$/.test(normalizedTime)) {
      setError('La hora debe usar el formato HH:MM (Ej. 14:35).');
      return;
    }
    const normalizedZone = birthTimeZone.trim() || (normalizedTime ? fallbackBirthTimeZone.trim() : '');
    if (normalizedTime && !normalizedZone) {
      setError('Indica la zona horaria correspondiente a la hora de nacimiento.');
      return;
    }
    if (normalizedZone) {
      try {
        new Intl.DateTimeFormat('en-US', { timeZone: normalizedZone }).format();
      } catch {
        setError('La zona horaria no es válida. Usa, por ejemplo, America/Bogota.');
        return;
      }
    }
    const normalizedWeight = birthWeight.trim();
    const parsedWeight = normalizedWeight ? Number(normalizedWeight) : null;
    if (parsedWeight !== null && (!Number.isFinite(parsedWeight) || parsedWeight < 200 || parsedWeight > 8000)) {
      setError('El peso al nacer debe estar entre 200 y 8000 gramos.');
      return;
    }

    const parseCm = (raw: string) => {
      const text = raw.trim().replace(',', '.');
      if (!text) return null;
      return /^\d{1,3}(?:\.\d{1,2})?$/.test(text) && Number(text) > 0 ? Number(text) : Number.NaN;
    };
    const birthLengthCm = parseCm(birthLength);
    const birthHeadCircumferenceCm = parseCm(birthHead);
    if ((birthLengthCm !== null && !Number.isFinite(birthLengthCm)) || (birthHeadCircumferenceCm !== null && !Number.isFinite(birthHeadCircumferenceCm))) {
      setError('Ingresa talla y perímetro cefálico en cm, con un valor mayor que cero y hasta dos decimales.');
      return;
    }
    setError(null);
    onSubmitBirthDate?.(birthDate.trim(), normalizedTime || null, normalizedTime ? normalizedZone : null, parsedWeight);
    onSubmitBirthMeasurements?.({ birthLengthCm, birthHeadCircumferenceCm });
    onContinue?.();
  };

  return (
    <OnboardingScreenFrame
      headerTitle="Perfil Del Niño"
      step={step}
      totalSteps={5}
      progressPercent={progressPercent}
      title="Fecha de Nacimiento"
      subtitle="Ingresa la fecha exacta de nacimiento para calcular las ventanas de desarrollo y vacunación correspondientes."
      onBack={onBack}
      onContinue={handleSubmit}
      continueText="Continuar"
      continueDisabled={!birthDate.trim()}
      testID="birth-date-screen"
    >
      <RNView style={styles.formContainer}>
        <Text variant="caption" colorRole="secondary" style={styles.fieldLabel}>
          FECHA DE NACIMIENTO (AAAA-MM-DD)
        </Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Seleccionar fecha de nacimiento"
          onPress={() => setShowDatePicker(true)}
          style={[styles.pickerField, error ? { borderColor: theme.error } : null]}
          testID="birth-date-input"
        >
          <Feather name="calendar" size={20} color="#0284C7" />
          <Text style={styles.pickerValue}>{birthDate || 'Selecciona una fecha'}</Text>
        </Pressable>
        {showDatePicker ? (
          <CreciendoDatePickerModal
            visible={showDatePicker}
            value={datePickerValue}
            mode="date"
            title="Fecha de Nacimiento"
            maximumDate={new Date()}
            onConfirm={(selectedDate) => {
              setShowDatePicker(false);
              setBirthDate(formatLocalDate(selectedDate));
              if (error) setError(null);
            }}
            onCancel={() => setShowDatePicker(false)}
            testID="birth-date-picker"
          />
        ) : null}
        {error ? (
          <Text variant="caption" colorRole="error" style={styles.errorMessage}>
            {error}
          </Text>
        ) : null}

        <Text variant="caption" colorRole="secondary" style={styles.fieldLabel}>
          HORA DE NACIMIENTO (OPCIONAL)
        </Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Seleccionar hora de nacimiento"
          onPress={() => setShowTimePicker(true)}
          style={styles.pickerField}
          testID="birth-time-input"
        >
          <Feather name="clock" size={20} color="#0284C7" />
          <Text style={[styles.pickerValue, !timeOfBirth ? styles.placeholder : null]}>
            {timeOfBirth || 'Selecciona una hora'}
          </Text>
        </Pressable>
        {showTimePicker ? (
          <CreciendoDatePickerModal
            visible={showTimePicker}
            value={timePickerValue}
            mode="time"
            title="Hora de Nacimiento"
            is24Hour
            onConfirm={(selectedTime) => {
              setShowTimePicker(false);
              setTimeOfBirth(formatLocalTime(selectedTime));
              if (error) setError(null);
            }}
            onCancel={() => setShowTimePicker(false)}
            testID="birth-time-picker"
          />
        ) : null}

        <Text variant="caption" colorRole="secondary" style={styles.fieldLabel}>
          ZONA HORARIA DEL NACIMIENTO
        </Text>
        <RNView style={styles.readOnlyField} testID="birth-timezone-display">
          <Feather name="globe" size={20} color="#64748B" />
          <Text style={styles.readOnlyValue}>
            {birthTimeZone || fallbackBirthTimeZone || 'Se usará la zona horaria del cuidado'}
          </Text>
        </RNView>

        <Input
          label="PESO AL NACER EN GRAMOS (OPCIONAL)"
          value={birthWeight}
          onChangeText={(val) => {
            setBirthWeight(val);
            if (error) setError(null);
          }}
          placeholder="Ej. 3250"
          keyboardType="numeric"
          maxLength={4}
          testID="birth-weight-input"
        />
        <Input label="TALLA / LONGITUD AL NACER EN CM (OPCIONAL)" value={birthLength}
          onChangeText={(value) => { setBirthLength(value); if (error) setError(null); }}
          placeholder="Ej. 49,5" keyboardType="decimal-pad" maxLength={6} testID="birth-length-input" />
        <Input label="PERÍMETRO CEFÁLICO AL NACER EN CM (OPCIONAL)" value={birthHead}
          onChangeText={(value) => { setBirthHead(value); if (error) setError(null); }}
          placeholder="Ej. 34,2" keyboardType="decimal-pad" maxLength={6} testID="birth-head-input" />
      </RNView>
    </OnboardingScreenFrame>
  );
};

const styles = StyleSheet.create({
  formContainer: {
    marginTop: 12,
  },
  fieldLabel: {
    marginTop: 8,
    marginBottom: 4,
  },
  pickerField: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 12,
    borderRadius: 10,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
  },
  pickerValue: {
    flex: 1,
    fontSize: 16,
    color: '#0F172A',
  },
  placeholder: {
    color: '#64748B',
  },
  readOnlyField: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 12,
    borderRadius: 10,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#CBD5E1',
  },
  readOnlyValue: {
    flex: 1,
    fontSize: 16,
    color: '#64748B',
  },
  errorMessage: {
    marginTop: 4,
  },
});
