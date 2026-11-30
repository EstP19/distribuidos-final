import React, { useState } from 'react';
import DateTimePicker, { type DateTimePickerEvent } from '@react-native-community/datetimepicker';
import { Feather } from '@expo/vector-icons';
import { Platform, Pressable, StyleSheet, View } from 'react-native';
import { Button } from '../../ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../../ui/card';
import { Input } from '../../ui/input';
import { Text } from '../../ui/text';
import { CreciendoDatePickerModal } from '../../ui/date-time-picker-modal';
import { AnthropometryMeasurement } from '../../modules/growth/growth-contracts';

export interface MeasurementContextScreenScreenProps {
  initialMeasuredAt?: string;
  onContinue: (context: {
    measuredAt: string;
    source: AnthropometryMeasurement['source'];
    notes?: string;
  }) => void;
  onBack?: () => void;
}

export function MeasurementContextScreenScreen({
  initialMeasuredAt,
  onContinue,
  onBack,
}: MeasurementContextScreenScreenProps): React.JSX.Element {
  const [measuredAt, setMeasuredAt] = useState(() => initialMeasuredAt ?? new Date().toISOString().substring(0, 10));
  const [source, setSource] = useState<AnthropometryMeasurement['source']>('GUARDIAN_OBSERVATION');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState<string | undefined>();
  const [showDatePicker, setShowDatePicker] = useState(false);

  const parseLocalDate = (value: string): Date | null => {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value.trim());
    if (!match) return null;
    const year = Number(match[1]);
    const month = Number(match[2]);
    const day = Number(match[3]);
    const date = new Date(year, month - 1, day);
    return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day ? date : null;
  };

  const formatLocalDate = (value: Date): string =>
    `${value.getFullYear().toString().padStart(4, '0')}-${(value.getMonth() + 1).toString().padStart(2, '0')}-${value.getDate().toString().padStart(2, '0')}`;

  const handleDateChange = (event: DateTimePickerEvent, value?: Date) => {
    setShowDatePicker(false);
    if (event.type === 'dismissed' || !value) return;
    setMeasuredAt(formatLocalDate(value));
    setError(undefined);
  };

  const handleContinue = () => {
    if (!parseLocalDate(measuredAt) || !/^\d{4}-\d{2}-\d{2}$/.test(measuredAt)) {
      setError('Formato de fecha inválido (AAAA-MM-DD)');
      return;
    }
    setError(undefined);
    onContinue({
      // The flow captures a civil date, not a time. Noon UTC remains the same civil date
      // in the supported CO/US care zones when the backend derives localDate.
      measuredAt: `${measuredAt}T12:00:00.000Z`,
      source,
      notes: notes.trim() || undefined,
    });
  };

  return (
    <View style={styles.container} testID="measurement-context-screen">
      <Card style={styles.card}>
        <CardHeader>
          <CardTitle>Contexto y Fecha de Medición</CardTitle>
        </CardHeader>
        <CardContent style={styles.content}>
          <Text style={styles.subtitle}>
            Especifica la fecha de la toma de datos y el origen de la observación.
          </Text>

          <Text style={styles.fieldLabel}>Fecha de Medición</Text>
          <Pressable
            testID="measured-at-input"
            accessibilityRole="button"
            accessibilityLabel={`Fecha de medición ${measuredAt}`}
            onPress={() => setShowDatePicker(true)}
            style={[styles.datePicker, error ? styles.datePickerError : null]}
          >
            <Feather name="calendar" size={20} color="#0284C7" />
            <Text style={styles.datePickerValue}>{measuredAt}</Text>
          </Pressable>
          {showDatePicker ? (
            <CreciendoDatePickerModal
              visible={showDatePicker}
              value={parseLocalDate(measuredAt) ?? new Date()}
              mode="date"
              title="Fecha de Medición"
              maximumDate={new Date()}
              onConfirm={(selectedDate) => {
                setShowDatePicker(false);
                setMeasuredAt(formatLocalDate(selectedDate));
                if (error) setError(undefined);
              }}
              onCancel={() => setShowDatePicker(false)}
              testID="measured-at-picker"
            />
          ) : null}
          {error ? <Text style={styles.errorMessage}>{error}</Text> : null}

          <View style={styles.sourceSelector}>
            <Text style={styles.sourceLabel}>Origen de la medición:</Text>
            <View style={styles.sourceButtons}>
              <Button
                testID="source-guardian-btn"
                variant={source === 'GUARDIAN_OBSERVATION' ? 'default' : 'outline'}
                onPress={() => setSource('GUARDIAN_OBSERVATION')}
              >
                Observación del Cuidador
              </Button>
              <Button
                testID="source-clinician-btn"
                variant={source === 'CLINICIAN_ENTRY' ? 'default' : 'outline'}
                onPress={() => setSource('CLINICIAN_ENTRY')}
              >
                Consulta Médica
              </Button>
              <Button
                testID="source-device-btn"
                variant={source === 'DEVICE_SYNC' ? 'default' : 'outline'}
                onPress={() => setSource('DEVICE_SYNC')}
              >
                Dispositivo / Importación
              </Button>
            </View>
          </View>

          <Input
            testID="notes-input"
            label="Notas Adicionales (Opcional)"
            placeholder="ej. Balanza del consultorio pediátrico"
            value={notes}
            onChangeText={setNotes}
          />

          <View style={styles.actions}>
            {onBack && (
              <Button testID="back-btn" variant="outline" onPress={onBack}>
                Atrás
              </Button>
            )}
            <Button testID="continue-btn" variant="default" onPress={handleContinue}>
              Revisar Medición
            </Button>
          </View>
        </CardContent>
      </Card>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    justifyContent: 'center',
  },
  card: {
    padding: 16,
  },
  content: {
    gap: 16,
  },
  subtitle: {
    fontSize: 14,
    color: '#666',
  },
  fieldLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#334155',
  },
  datePicker: {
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
  datePickerError: {
    borderColor: '#B91C1C',
  },
  datePickerValue: {
    fontSize: 16,
    color: '#0F172A',
  },
  errorMessage: {
    fontSize: 13,
    color: '#B91C1C',
  },
  sourceSelector: {
    gap: 8,
  },
  sourceLabel: {
    fontSize: 14,
    fontWeight: '600',
  },
  sourceButtons: {
    gap: 8,
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 12,
    marginTop: 12,
  },
});
