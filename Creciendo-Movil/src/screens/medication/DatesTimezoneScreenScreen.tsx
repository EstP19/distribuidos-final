import React, { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Button } from '../../ui/button';
import { Card, CardContent } from '../../ui/card';
import { Input } from '../../ui/input';
import { Text } from '../../ui/text';

export interface DatesTimezoneScreenScreenProps {
  onContinue: (startDate: string, endDate?: string, timezone?: string) => void;
  onBack?: () => void;
}

export function DatesTimezoneScreenScreen({
  onContinue,
  onBack,
}: DatesTimezoneScreenScreenProps): React.JSX.Element {
  const [startDateStr, setStartDateStr] = useState('2026-03-01');
  const [endDateStr, setEndDateStr] = useState('');
  const [timezone, setTimezone] = useState('America/Bogota');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleNext = () => {
    if (!startDateStr.trim()) {
      setErrorMessage('Por favor ingrese la fecha de inicio (AAAA-MM-DD).');
      return;
    }

    setErrorMessage(null);
    onContinue(
      startDateStr.trim(),
      endDateStr.trim() || undefined,
      timezone.trim() || 'America/Bogota'
    );
  };

  return (
    <ScrollView style={styles.container} testID="dates-timezone-screen">
      <Card style={styles.card}>
        <CardContent style={styles.cardContent}>
          <Text style={styles.title}>Duración y Zona Horaria</Text>
          <Text style={styles.subtitle}>
            Defina la fecha de inicio del tratamiento y la zona horaria IANA para calcular los recordatorios locales y reconciliar cambios de horario o DST.
          </Text>

          <View style={styles.fieldGroup}>
            <Text style={styles.label}>Fecha de inicio (AAAA-MM-DD) *</Text>
            <Input
              testID="start-date-input"
              placeholder="2026-03-01"
              value={startDateStr}
              onChangeText={(t) => {
                setStartDateStr(t);
                setErrorMessage(null);
              }}
            />
          </View>

          <View style={styles.fieldGroup}>
            <Text style={styles.label}>Fecha de fin (Opcional - AAAA-MM-DD)</Text>
            <Input
              testID="end-date-input"
              placeholder="Ej. 2026-03-07 para 7 días"
              value={endDateStr}
              onChangeText={setEndDateStr}
            />
          </View>

          <View style={styles.fieldGroup}>
            <Text style={styles.label}>Zona horaria IANA de referencia</Text>
            <Input
              testID="timezone-input"
              placeholder="America/Bogota"
              value={timezone}
              onChangeText={setTimezone}
            />
          </View>

          {errorMessage ? (
            <View style={styles.errorBox} testID="error-box">
              <Text style={styles.errorText}>⚠️ {errorMessage}</Text>
            </View>
          ) : null}

          <View style={styles.infoBox}>
            <Text style={styles.infoText}>
              Los recordatorios de tomas se ajustarán automáticamente si viaja a otra zona horaria manteniendo las horas de intervalo requeridas.
            </Text>
          </View>

          <View style={styles.actionRow}>
            {onBack ? (
              <Button testID="back-btn" variant="outline" onPress={onBack}>
                Atrás
              </Button>
            ) : null}
            <Button testID="continue-btn" onPress={handleNext}>
              Siguiente: Verificación de Peso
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
  fieldGroup: {
    gap: 6,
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
  infoBox: {
    backgroundColor: '#F0F9FF',
    borderColor: '#BAE6FD',
    borderWidth: 1,
    padding: 12,
    borderRadius: 8,
  },
  infoText: {
    fontSize: 11,
    color: '#0369A1',
    lineHeight: 16,
  },
  actionRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 12,
    marginTop: 8,
  },
});
