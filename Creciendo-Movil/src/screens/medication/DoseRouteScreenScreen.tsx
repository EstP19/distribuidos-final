import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { MedicationRoute } from '../../modules/medication/medication-contracts';
import { Button } from '../../ui/button';
import { Card, CardContent } from '../../ui/card';
import { Input } from '../../ui/input';
import { Text } from '../../ui/text';

export interface DoseRouteScreenScreenProps {
  onContinue: (declaredQuantity: number, quantityUnit: string, route: MedicationRoute) => void;
  onBack?: () => void;
}

const routesList: { label: string; value: MedicationRoute }[] = [
  { label: 'Vía Oral (jarabe, gotas, tabletas)', value: 'ORAL' },
  { label: 'Vía Tópica (crema, ungüento)', value: 'TOPICAL' },
  { label: 'Vía Oftálmica (gotas en ojos)', value: 'OPHTHALMIC' },
  { label: 'Vía Ótica (gotas en oídos)', value: 'OTIC' },
  { label: 'Vía Nasal (spray, gotas en nariz)', value: 'NASAL' },
  { label: 'Inhalada (inhalador, nebulización)', value: 'INHALATION' },
  { label: 'Vía Rectal (supositorio)', value: 'RECTAL' },
  { label: 'Otra vía', value: 'OTHER' },
];

export function DoseRouteScreenScreen({
  onContinue,
  onBack,
}: DoseRouteScreenScreenProps): React.JSX.Element {
  const [quantityStr, setQuantityStr] = useState('');
  const [quantityUnit, setQuantityUnit] = useState('ml');
  const [selectedRoute, setSelectedRoute] = useState<MedicationRoute>('ORAL');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleNext = () => {
    const num = parseFloat(quantityStr.replace(',', '.'));
    if (isNaN(num) || num <= 0) {
      setErrorMessage('Por favor ingrese una cantidad numérica mayor a cero.');
      return;
    }
    if (!quantityUnit.trim()) {
      setErrorMessage('Por favor especifique la unidad de medida (ej. ml, gotas, tableta).');
      return;
    }

    setErrorMessage(null);
    onContinue(num, quantityUnit.trim(), selectedRoute);
  };

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        testID="dose-route-screen"
      >
        <Card style={styles.card}>
          <CardContent style={styles.cardContent}>
            <Text style={styles.title}>Dosis y Vía de Administración</Text>
            <Text style={styles.subtitle}>
              Ingrese la cantidad exacta por cada toma declarada en la receta médica.
            </Text>

            <View style={styles.fieldGroup}>
              <Text style={styles.label}>Cantidad por toma *</Text>
              <View style={styles.rowInputs}>
                <Input
                  testID="quantity-input"
                  style={styles.quantityInput}
                  keyboardType="decimal-pad"
                  placeholder="Ej. 5"
                  value={quantityStr}
                  onChangeText={(t) => {
                    setQuantityStr(t);
                    setErrorMessage(null);
                  }}
                />
                <Input
                  testID="unit-input"
                  style={styles.unitInput}
                  placeholder="Unidad (ml, gotas, tab)"
                  value={quantityUnit}
                  onChangeText={(t) => {
                    setQuantityUnit(t);
                    setErrorMessage(null);
                  }}
                />
              </View>
            </View>

            {errorMessage ? (
              <View style={styles.errorBox} testID="error-box">
                <Text style={styles.errorText}>⚠️ {errorMessage}</Text>
              </View>
            ) : null}

            <View style={styles.fieldGroup}>
              <Text style={styles.label}>Vía de Administración *</Text>
              <View style={styles.routesContainer}>
                {routesList.map((r) => (
                  <Card
                    key={r.value}
                    testID={`route-option-${r.value}`}
                    style={[
                      styles.routeCard,
                      selectedRoute === r.value && styles.routeCardSelected,
                    ]}
                    onPress={() => setSelectedRoute(r.value)}
                  >
                    <CardContent style={styles.routeCardContent}>
                      <Text
                        style={[
                          styles.routeText,
                          selectedRoute === r.value && styles.routeTextSelected,
                        ]}
                      >
                        {r.label}
                      </Text>
                    </CardContent>
                  </Card>
                ))}
              </View>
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
                style={styles.continueBtn}
                onPress={handleNext}
              >
                Siguiente: Frecuencia y Horario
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
    gap: 8,
  },
  label: {
    fontSize: 13,
    fontWeight: '700',
    color: '#334155',
  },
  rowInputs: {
    flexDirection: 'row',
    gap: 12,
  },
  quantityInput: {
    flex: 1,
  },
  unitInput: {
    flex: 1.5,
  },
  errorBox: {
    backgroundColor: '#FEF2F2',
    borderColor: '#FCA5A5',
    borderWidth: 1,
    padding: 12,
    borderRadius: 12,
  },
  errorText: {
    fontSize: 12,
    color: '#991B1B',
    fontWeight: '600',
  },
  routesContainer: {
    gap: 8,
  },
  routeCard: {
    backgroundColor: '#F8FAFC',
    borderColor: '#E2E8F0',
    borderWidth: 1,
    borderRadius: 14,
  },
  routeCardSelected: {
    borderColor: '#0284C7',
    borderWidth: 2,
    backgroundColor: '#F0F9FF',
  },
  routeCardContent: {
    padding: 12,
  },
  routeText: {
    fontSize: 13,
    color: '#334155',
  },
  routeTextSelected: {
    fontWeight: '800',
    color: '#0369A1',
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
});
