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

export interface MedicineConcentrationScreenScreenProps {
  onContinue: (medicineName: string, activeIngredient?: string, concentration?: string) => void;
  onBack?: () => void;
}

export function MedicineConcentrationScreenScreen({
  onContinue,
  onBack,
}: MedicineConcentrationScreenScreenProps): React.JSX.Element {
  const [medicineName, setMedicineName] = useState('');
  const [activeIngredient, setActiveIngredient] = useState('');
  const [concentration, setConcentration] = useState('');

  const isValid = medicineName.trim().length > 0;

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        testID="medicine-concentration-screen"
      >
        <Card style={styles.card}>
          <CardContent style={styles.cardContent}>
            <Text style={styles.title}>Nombre y Concentración</Text>
            <Text style={styles.subtitle}>
              Escriba la denominación del medicamento exactamente como figura en el empaque o receta.
            </Text>

            <View style={styles.fieldGroup}>
              <Text style={styles.label}>Nombre Comercial o Presentación *</Text>
              <Input
                testID="medicine-name-input"
                placeholder="Ej. Acetaminofén Jarabe Infantil"
                value={medicineName}
                onChangeText={setMedicineName}
              />
            </View>

            <View style={styles.fieldGroup}>
              <Text style={styles.label}>Principio Activo (Opcional)</Text>
              <Input
                testID="active-ingredient-input"
                placeholder="Ej. Paracetamol"
                value={activeIngredient}
                onChangeText={setActiveIngredient}
              />
            </View>

            <View style={styles.fieldGroup}>
              <Text style={styles.label}>Concentración (Opcional)</Text>
              <Input
                testID="concentration-input"
                placeholder="Ej. 120 mg / 5 ml o 100 mg/ml"
                value={concentration}
                onChangeText={setConcentration}
              />
            </View>

            <View style={styles.noticeBox}>
              <Text style={styles.noticeText}>
                ℹ️ Verifique los datos con la etiqueta física del envase antes de continuar.
              </Text>
            </View>

            <View style={styles.actionRow}>
              {onBack ? (
                <Button
                  testID="back-btn"
                  variant="outline"
                  style={styles.backBtn}
                  onPress={onBack}
                >
                  Atrás
                </Button>
              ) : null}
              <Button
                testID="continue-btn"
                disabled={!isValid}
                style={[styles.continueBtn, !isValid && styles.continueBtnDisabled]}
                onPress={() =>
                  isValid &&
                  onContinue(
                    medicineName.trim(),
                    activeIngredient.trim() || undefined,
                    concentration.trim() || undefined
                  )
                }
              >
                Siguiente: Dosis y Vía
              </Button>
            </View>
          </CardContent>
        </Card>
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
    flexGrow: 1,
    padding: 16,
    justifyContent: 'center',
    paddingBottom: 32,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderColor: '#E2E8F0',
    borderWidth: 1,
    borderRadius: 20,
    padding: 16,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  cardContent: {
    gap: 16,
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    color: '#0F172A',
  },
  subtitle: {
    fontSize: 13,
    color: '#64748B',
    lineHeight: 18,
  },
  fieldGroup: {
    gap: 6,
  },
  label: {
    fontSize: 13,
    fontWeight: '700',
    color: '#334155',
  },
  noticeBox: {
    backgroundColor: '#F0F9FF',
    borderColor: '#BAE6FD',
    borderWidth: 1,
    padding: 12,
    borderRadius: 12,
  },
  noticeText: {
    fontSize: 12,
    color: '#0369A1',
    lineHeight: 16,
  },
  actionRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 12,
    marginTop: 8,
  },
  backBtn: {
    borderRadius: 12,
    borderColor: '#CBD5E1',
    flex: 1,
  },
  continueBtn: {
    borderRadius: 12,
    backgroundColor: '#0284C7',
    flex: 2,
  },
  continueBtnDisabled: {
    opacity: 0.5,
  },
});
