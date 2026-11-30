import React, { useState } from 'react';
import { Modal, Pressable, StyleSheet, View as RNView } from 'react-native';
import { Feather, Ionicons } from '@expo/vector-icons';
import { Text } from '../../ui';
import { OnboardingScreenFrame } from '../../modules/onboarding/components/OnboardingScreenFrame';

export type CountryCode = 'CO' | 'US';

export interface CountryOfCareScreenScreenProps {
  step?: number;
  progressPercent?: number;
  initialCountry?: CountryCode;
  initialTimezone?: string;
  onSelectCountry?: (country: CountryCode) => void;
  onSelectTimezone?: (timezone: string) => void;
  onContinue?: () => void;
  onBack?: () => void;
}

const COUNTRIES: { code: CountryCode; name: string; scheme: string }[] = [
  { code: 'CO', name: 'Colombia', scheme: 'Esquema PAI Oficial' },
  { code: 'US', name: 'Estados Unidos (US)', scheme: 'Esquema ACIP / CDC' },
];

const TIMEZONES: { id: string; label: string }[] = [
  { id: 'America/Bogota', label: 'America/Bogota (GMT-5)' },
  { id: 'America/New_York', label: 'America/New_York (GMT-4/5)' },
  { id: 'America/Chicago', label: 'America/Chicago (GMT-5/6)' },
  { id: 'America/Denver', label: 'America/Denver (GMT-6/7)' },
  { id: 'America/Los_Angeles', label: 'America/Los_Angeles (GMT-7/8)' },
  { id: 'America/Mexico_City', label: 'America/Mexico_City (GMT-6)' },
];

export const CountryOfCareScreenScreen: React.FC<CountryOfCareScreenScreenProps> = ({
  step = 1,
  progressPercent = 10,
  initialCountry = 'CO',
  initialTimezone = 'America/Bogota',
  onSelectCountry,
  onSelectTimezone,
  onContinue = () => {},
  onBack,
}) => {
  const [country, setCountry] = useState<CountryCode>(initialCountry);
  const [timezone, setTimezone] = useState<string>(initialTimezone);
  const [countryModalVisible, setCountryModalVisible] = useState(false);
  const [tzModalVisible, setTzModalVisible] = useState(false);

  const selectedCountryObj = COUNTRIES.find((c) => c.code === country) || COUNTRIES[0];
  const selectedTzObj = TIMEZONES.find((t) => t.id === timezone) || TIMEZONES[0];

  const handleCountrySelect = (c: CountryCode) => {
    setCountry(c);
    onSelectCountry?.(c);
    setCountryModalVisible(false);
  };

  const handleTzSelect = (tz: string) => {
    setTimezone(tz);
    onSelectTimezone?.(tz);
    setTzModalVisible(false);
  };

  const handleContinue = () => {
    onSelectCountry?.(country);
    onSelectTimezone?.(timezone);
    onContinue();
  };

  return (
    <OnboardingScreenFrame
      headerTitle="Preferencias De Salud"
      step={step}
      totalSteps={5}
      progressPercent={progressPercent}
      onBack={onBack}
      onContinue={handleContinue}
      continueText="Siguiente"
      testID="country-of-care-screen"
    >
      <RNView style={styles.container}>
        {/* Dropdown 1: País de cuidado */}
        <RNView style={styles.fieldGroup}>
          <Text variant="bodyMedium" style={styles.fieldLabel}>
            País de cuidado
          </Text>
          <Pressable
            onPress={() => setCountryModalVisible(true)}
            accessibilityRole="button"
            accessibilityLabel="Seleccionar país de cuidado"
            style={styles.dropdownSelector}
            testID="country-co-option"
          >
            <Text style={styles.dropdownValueText}>{selectedCountryObj.name}</Text>
            <Feather name="chevron-down" size={20} color="#64748B" />
          </Pressable>
        </RNView>

        {/* Dropdown 2: Zona Horaria */}
        <RNView style={styles.fieldGroup}>
          <Text variant="bodyMedium" style={styles.fieldLabel}>
            Zona Horaria
          </Text>
          <Pressable
            onPress={() => setTzModalVisible(true)}
            accessibilityRole="button"
            accessibilityLabel="Seleccionar zona horaria"
            style={styles.dropdownSelector}
            testID="tz-selector"
          >
            <Text style={styles.dropdownValueText}>{selectedTzObj.label}</Text>
            <Feather name="chevron-down" size={20} color="#64748B" />
          </Pressable>
        </RNView>

        {/* Center Map Pin Badge Illustration */}
        <RNView style={styles.mapIllustrationContainer}>
          <RNView style={styles.mapCircleOuter}>
            <RNView style={styles.mapCircleInner}>
              <Ionicons name="location-sharp" size={44} color="#0284C7" />
            </RNView>
          </RNView>
        </RNView>
      </RNView>

      {/* Country Selection Modal */}
      <Modal testID="country-picker-modal" visible={countryModalVisible} transparent animationType="fade" onRequestClose={() => setCountryModalVisible(false)}>
        <Pressable style={styles.modalOverlay} onPress={() => setCountryModalVisible(false)}>
          <RNView style={styles.modalContent}>
            <Text variant="titleMedium" style={styles.modalTitle}>
              Selecciona el país de cuidado
            </Text>
            {COUNTRIES.map((c) => (
              <Pressable
                key={c.code}
                onPress={() => handleCountrySelect(c.code)}
                style={[styles.modalItem, country === c.code && styles.modalItemSelected]}
                testID={`country-${c.code.toLowerCase()}-option`}
              >
                <RNView style={styles.modalItemTextCol}>
                  <Text style={[styles.modalItemName, country === c.code && styles.modalItemTextSelected]}>
                    {c.name}
                  </Text>
                  <Text style={styles.modalItemScheme}>{c.scheme}</Text>
                </RNView>
                {country === c.code && <Feather name="check" size={18} color="#0284C7" />}
              </Pressable>
            ))}
          </RNView>
        </Pressable>
      </Modal>

      {/* Timezone Selection Modal */}
      <Modal testID="timezone-picker-modal" visible={tzModalVisible} transparent animationType="fade" onRequestClose={() => setTzModalVisible(false)}>
        <Pressable style={styles.modalOverlay} onPress={() => setTzModalVisible(false)}>
          <RNView style={styles.modalContent}>
            <Text variant="titleMedium" style={styles.modalTitle}>
              Selecciona tu zona horaria
            </Text>
            {TIMEZONES.map((t) => (
              <Pressable
                key={t.id}
                onPress={() => handleTzSelect(t.id)}
                style={[styles.modalItem, timezone === t.id && styles.modalItemSelected]}
              >
                <Text style={[styles.modalItemName, timezone === t.id && styles.modalItemTextSelected]}>
                  {t.label}
                </Text>
                {timezone === t.id && <Feather name="check" size={18} color="#0284C7" />}
              </Pressable>
            ))}
          </RNView>
        </Pressable>
      </Modal>
    </OnboardingScreenFrame>
  );
};

const styles = StyleSheet.create({
  container: {
    gap: 20,
    marginTop: 8,
  },
  fieldGroup: {
    gap: 8,
  },
  fieldLabel: {
    fontWeight: '600',
    fontSize: 14,
    color: '#334155',
  },
  dropdownSelector: {
    height: 54,
    borderRadius: 16,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  dropdownValueText: {
    fontSize: 15,
    color: '#0F172A',
    fontWeight: '500',
  },
  mapIllustrationContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 36,
  },
  mapCircleOuter: {
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: '#F0F9FF',
    borderWidth: 1,
    borderColor: '#E0F2FE',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#0284C7',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 16,
    elevation: 3,
  },
  mapCircleInner: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.4)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  modalContent: {
    width: '100%',
    maxWidth: 360,
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 20,
    gap: 10,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 20,
    elevation: 6,
  },
  modalTitle: {
    fontWeight: '700',
    fontSize: 17,
    color: '#0F172A',
    marginBottom: 8,
  },
  modalItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderRadius: 12,
    backgroundColor: '#F8FAFC',
  },
  modalItemSelected: {
    backgroundColor: '#F0F9FF',
    borderWidth: 1,
    borderColor: '#BAE6FD',
  },
  modalItemTextCol: {
    flex: 1,
    gap: 2,
  },
  modalItemName: {
    fontSize: 15,
    fontWeight: '600',
    color: '#1E293B',
  },
  modalItemScheme: {
    fontSize: 12,
    color: '#64748B',
  },
  modalItemTextSelected: {
    color: '#0284C7',
  },
});
