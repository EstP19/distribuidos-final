import React, { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { MedicationFrequencyType } from '../../modules/medication/medication-contracts';
import { Button } from '../../ui/button';
import { Card, CardContent } from '../../ui/card';
import { Input } from '../../ui/input';
import { Text } from '../../ui/text';

export interface FrequencyScheduleScreenScreenProps {
  onContinue: (
    frequencyType: MedicationFrequencyType,
    everyNHours?: number,
    scheduleTimes?: string[]
  ) => void;
  onBack?: () => void;
}

export function FrequencyScheduleScreenScreen({
  onContinue,
  onBack,
}: FrequencyScheduleScreenScreenProps): React.JSX.Element {
  const [freqType, setFreqType] = useState<MedicationFrequencyType>('EVERY_N_HOURS');
  const [everyNHoursStr, setEveryNHoursStr] = useState('8');
  const [time1, setTime1] = useState('08:00');
  const [time2, setTime2] = useState('20:00');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleNext = () => {
    if (freqType === 'EVERY_N_HOURS') {
      const hours = parseInt(everyNHoursStr, 10);
      if (isNaN(hours) || hours <= 0 || hours > 24) {
        setErrorMessage('Ingrese un intervalo de horas válido entre 1 y 24.');
        return;
      }
      setErrorMessage(null);
      onContinue('EVERY_N_HOURS', hours);
    } else if (freqType === 'SPECIFIC_TIMES_DAILY') {
      if (!time1.trim()) {
        setErrorMessage('Ingrese al menos un horario del día.');
        return;
      }
      const times = [time1.trim()];
      if (time2.trim()) times.push(time2.trim());

      setErrorMessage(null);
      onContinue('SPECIFIC_TIMES_DAILY', undefined, times);
    } else {
      setErrorMessage(null);
      onContinue('AS_NEEDED');
    }
  };

  return (
    <ScrollView style={styles.container} testID="frequency-schedule-screen">
      <Card style={styles.card}>
        <CardContent style={styles.cardContent}>
          <Text style={styles.title}>Frecuencia y Horario</Text>
          <Text style={styles.subtitle}>
            Establezca la frecuencia registrada para coordinar los recordatorios locales. Creciendo no modifica los intervalos prescritos por el profesional.
          </Text>

          <View style={styles.typeSelector}>
            <Card
              testID="freq-type-EVERY_N_HOURS"
              style={[
                styles.typeCard,
                freqType === 'EVERY_N_HOURS' && styles.typeCardSelected,
              ]}
              onPress={() => setFreqType('EVERY_N_HOURS')}
            >
              <CardContent style={styles.typeCardContent}>
                <Text style={styles.typeTitle}>Intervalo Regular de Horas</Text>
                <Text style={styles.typeSubtitle}>Ej. Cada 8 horas, cada 6 horas</Text>
              </CardContent>
            </Card>

            <Card
              testID="freq-type-SPECIFIC_TIMES_DAILY"
              style={[
                styles.typeCard,
                freqType === 'SPECIFIC_TIMES_DAILY' && styles.typeCardSelected,
              ]}
              onPress={() => setFreqType('SPECIFIC_TIMES_DAILY')}
            >
              <CardContent style={styles.typeCardContent}>
                <Text style={styles.typeTitle}>Horarios Específicos al Día</Text>
                <Text style={styles.typeSubtitle}>Ej. 08:00 y 20:00</Text>
              </CardContent>
            </Card>

            <Card
              testID="freq-type-AS_NEEDED"
              style={[
                styles.typeCard,
                freqType === 'AS_NEEDED' && styles.typeCardSelected,
              ]}
              onPress={() => setFreqType('AS_NEEDED')}
            >
              <CardContent style={styles.typeCardContent}>
                <Text style={styles.typeTitle}>Según Necesidad (PRN)</Text>
                <Text style={styles.typeSubtitle}>Sin horario fijo preprogramado</Text>
              </CardContent>
            </Card>
          </View>

          {freqType === 'EVERY_N_HOURS' ? (
            <View style={styles.fieldGroup}>
              <Text style={styles.label}>Tomar cada cuántas horas:</Text>
              <Input
                testID="every-n-hours-input"
                keyboardType="number-pad"
                placeholder="8"
                value={everyNHoursStr}
                onChangeText={(t) => {
                  setEveryNHoursStr(t);
                  setErrorMessage(null);
                }}
              />
            </View>
          ) : null}

          {freqType === 'SPECIFIC_TIMES_DAILY' ? (
            <View style={styles.fieldGroup}>
              <Text style={styles.label}>Horario principal (HH:MM)</Text>
              <Input
                testID="time1-input"
                placeholder="08:00"
                value={time1}
                onChangeText={(t) => {
                  setTime1(t);
                  setErrorMessage(null);
                }}
              />

              <Text style={styles.label}>Segundo horario (Opcional)</Text>
              <Input
                testID="time2-input"
                placeholder="20:00"
                value={time2}
                onChangeText={setTime2}
              />
            </View>
          ) : null}

          {errorMessage ? (
            <View style={styles.errorBox} testID="error-box">
              <Text style={styles.errorText}>⚠️ {errorMessage}</Text>
            </View>
          ) : null}

          <View style={styles.actionRow}>
            {onBack ? (
              <Button testID="back-btn" variant="outline" onPress={onBack}>
                Atrás
              </Button>
            ) : null}
            <Button testID="continue-btn" onPress={handleNext}>
              Siguiente: Duración y Zona Horaria
            </Button>
          </View>
        </CardContent>
      </Card>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
    padding: 16,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderColor: '#E5E7EB',
    borderWidth: 1,
    borderRadius: 12,
  },
  cardContent: {
    padding: 16,
    gap: 16,
  },
  title: {
    fontSize: 20,
    fontWeight: '800',
    color: '#111827',
  },
  subtitle: {
    fontSize: 12,
    color: '#6B7280',
    lineHeight: 16,
  },
  typeSelector: {
    gap: 10,
  },
  typeCard: {
    backgroundColor: '#F9FAFB',
    borderColor: '#E5E7EB',
    borderWidth: 1,
    borderRadius: 8,
  },
  typeCardSelected: {
    borderColor: '#0284C7',
    borderWidth: 2,
    backgroundColor: '#F0F9FF',
  },
  typeCardContent: {
    padding: 12,
    gap: 2,
  },
  typeTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#1F2937',
  },
  typeSubtitle: {
    fontSize: 12,
    color: '#6B7280',
  },
  fieldGroup: {
    gap: 8,
    marginTop: 4,
  },
  label: {
    fontSize: 13,
    fontWeight: '700',
    color: '#374151',
  },
  errorBox: {
    backgroundColor: '#FEF2F2',
    borderColor: '#FCA5A5',
    borderWidth: 1,
    padding: 10,
    borderRadius: 8,
  },
  errorText: {
    fontSize: 12,
    color: '#991B1B',
  },
  actionRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 12,
    marginTop: 8,
  },
});
