import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { Button } from '../../ui/button';
import { Card, CardContent } from '../../ui/card';
import { Input } from '../../ui/input';
import { Text } from '../../ui/text';

export interface AdministrationDetailsFormData {
  administeredAt: string;
  lotNumber?: string;
  clinicLocation?: string;
  notes?: string;
}

export interface AdministrationDetailsScreenScreenProps {
  vaccineCode?: string;
  doseNumber?: number;
  onSubmitDetails?: (data: AdministrationDetailsFormData) => void;
}

export function AdministrationDetailsScreenScreen({
  vaccineCode = 'VACCINE',
  doseNumber = 1,
  onSubmitDetails,
}: AdministrationDetailsScreenScreenProps): React.JSX.Element {
  const [administeredAt, setAdministeredAt] = useState(new Date().toISOString().substring(0, 10));
  const [lotNumber, setLotNumber] = useState('');
  const [clinicLocation, setClinicLocation] = useState('');
  const [notes, setNotes] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = () => {
    if (!administeredAt.trim()) {
      setErrorMsg('La fecha de aplicación es requerida.');
      return;
    }

    const dateVal = new Date(administeredAt);
    if (isNaN(dateVal.getTime())) {
      setErrorMsg('Formato de fecha inválido. Use AAAA-MM-DD.');
      return;
    }

    if (dateVal.getTime() > Date.now()) {
      setErrorMsg('La fecha no puede ser en el futuro.');
      return;
    }

    setErrorMsg(null);
    if (onSubmitDetails) {
      onSubmitDetails({
        administeredAt,
        lotNumber: lotNumber.trim() || undefined,
        clinicLocation: clinicLocation.trim() || undefined,
        notes: notes.trim() || undefined,
      });
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.title} testID="admin-details-title">
          Detalles de Aplicación
        </Text>
        <Text style={styles.subtitle}>
          Vacuna: {vaccineCode} (Dosis {doseNumber})
        </Text>

        {errorMsg && (
          <View style={styles.errorBox} testID="details-error-banner">
            <Text style={styles.errorText}>{errorMsg}</Text>
          </View>
        )}

        <Card style={styles.formCard}>
          <CardContent style={styles.cardContent}>
            <Input
              testID="administered-date-input"
              label="Fecha de Aplicación (AAAA-MM-DD)*"
              placeholder="Ej: 2026-02-15"
              value={administeredAt}
              onChangeText={setAdministeredAt}
            />

            <Input
              testID="lot-number-input"
              label="Número de Lote (Opcional)"
              placeholder="Ej: LOT-98273"
              value={lotNumber}
              onChangeText={setLotNumber}
            />

            <Input
              testID="clinic-location-input"
              label="Centro de Salud / Clínica (Opcional)"
              placeholder="Ej: Centro de Salud San José"
              value={clinicLocation}
              onChangeText={setClinicLocation}
            />

            <Input
              testID="notes-input"
              label="Notas U Observaciones (Opcional)"
              placeholder="Ej: Presentó fiebre leve"
              value={notes}
              onChangeText={setNotes}
            />
          </CardContent>
        </Card>

        <Button
          testID="continue-review-btn"
          style={styles.submitBtn}
          onPress={handleSubmit}
        >
          Continuar a Revisión
        </Button>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  scrollContent: {
    padding: 16,
    gap: 14,
    paddingBottom: 32,
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    color: '#0F172A',
  },
  subtitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#0284C7',
  },
  errorBox: {
    backgroundColor: '#FEE2E2',
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#FCA5A5',
  },
  errorText: {
    fontSize: 13,
    color: '#991B1B',
    fontWeight: '600',
  },
  formCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 16,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.03,
    shadowRadius: 4,
    elevation: 1,
  },
  cardContent: {
    gap: 14,
  },
  submitBtn: {
    marginTop: 8,
    borderRadius: 14,
    backgroundColor: '#0284C7',
    paddingVertical: 14,
  },
});
