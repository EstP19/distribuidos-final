import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View as RNView } from 'react-native';
import { Feather, Ionicons } from '@expo/vector-icons';
import { Button, Text, useCreciendoTheme } from '../../ui';
import { OnboardingScreenFrame } from '../../modules/onboarding/components/OnboardingScreenFrame';

export interface PrivacyConsentScreenScreenProps {
  initialTermsAccepted?: boolean;
  initialMedicalAccepted?: boolean;
  onAcceptConsent?: (accepted: boolean) => void;
  onContinue?: () => void;
  onBack?: () => void;
}

export const PrivacyConsentScreenScreen: React.FC<PrivacyConsentScreenScreenProps> = ({
  initialTermsAccepted = false,
  initialMedicalAccepted = false,
  onAcceptConsent,
  onContinue = () => {},
  onBack,
}) => {
  const theme = useCreciendoTheme();
  const [termsAccepted, setTermsAccepted] = useState(initialTermsAccepted);
  const [medicalAccepted, setMedicalAccepted] = useState(initialMedicalAccepted);

  const canContinue = termsAccepted && medicalAccepted;

  const handleTermsToggle = () => {
    const next = !termsAccepted;
    setTermsAccepted(next);
    onAcceptConsent?.(next && medicalAccepted);
  };

  const handleMedicalToggle = () => {
    const next = !medicalAccepted;
    setMedicalAccepted(next);
    onAcceptConsent?.(termsAccepted && next);
  };

  return (
    <OnboardingScreenFrame
      headerTitle="Registro De Cuenta"
      step={1}
      totalSteps={5}
      progressPercent={20}
      onBack={onBack}
      onContinue={onContinue}
      continueText="Aceptar y Continuar"
      continueDisabled={!canContinue}
      testID="privacy-consent-screen"
    >
      {/* Terms Card Container */}
      <RNView style={styles.card}>
        <RNView style={styles.cardHeader}>
          <Feather name="edit-3" size={18} color="#0284C7" />
          <Text variant="titleMedium" style={styles.cardTitle}>
            Términos y Privacidad
          </Text>
        </RNView>

        {/* Scrollable Terms Box */}
        <RNView style={styles.termsScrollBox}>
          <ScrollView
            nestedScrollEnabled
            showsVerticalScrollIndicator
            contentContainerStyle={styles.termsScrollInner}
          >
            <Text style={styles.termsParagraph}>
              Bienvenido a nuestro servicio. Antes de continuar, es importante que lea y comprenda nuestros términos de uso y políticas de privacidad relacionadas con el manejo de su información.
            </Text>

            <Text style={styles.termSectionTitle}>1. Recopilación de Datos:</Text>
            <Text style={styles.termsParagraph}>
              Recopilamos información de cuidado y seguimiento pediátrico (crecimiento, vacunas, hitos y notas) estrictamente delimitada por tutor y espacio de cuidado para brindarle una experiencia personalizada.
            </Text>

            <Text style={styles.termSectionTitle}>2. Uso de la Información:</Text>
            <Text style={styles.termsParagraph}>
              Su información será utilizada para organizar el historial del menor y ofrecer orientación educativa. No comercializamos sus datos ni los transferimos a terceros con fines publicitarios.
            </Text>

            <Text style={styles.termSectionTitle}>3. Uso de Inteligencia Artificial para Fines Educativos:</Text>
            <Text style={styles.termsParagraph}>
              El asistente de IA opera con fines exclusivamente formativos, organizativos y de acompañamiento. <Text style={styles.boldText}>No emite diagnósticos médicos, no prescribe fármacos ni sustituye la atención pediátrica profesional.</Text> Ante signos de alarma, la plataforma indicará acudir a urgencias de inmediato.
            </Text>

            <Text style={styles.termSectionTitle}>4. Políticas y Seguridad de Datos en la IA:</Text>
            <Text style={styles.termsParagraph}>
              Las consultas a la IA se procesan de forma aislada y contextual para cada menor. Los datos no son compartidos para entrenamiento de modelos públicos. Toda comunicación se encuentra cifrada bajo estrictos protocolos de seguridad y control de acceso del tutor.
            </Text>

            <Text style={styles.termSectionTitle}>5. Derechos del Usuario:</Text>
            <Text style={styles.termsParagraph}>
              Usted mantiene el control total de sus datos: puede solicitar rectificación, exportación o eliminación completa de los perfiles en cualquier momento.
            </Text>

            <Text style={[styles.termsParagraph, styles.termsClosing]}>
              Al aceptar estos términos, usted confirma que ha leído y comprendido nuestras políticas, el aviso de uso educativo de la IA y otorga su consentimiento informado.
            </Text>
          </ScrollView>
        </RNView>

        {/* Checkbox 1: Terms */}
        <Pressable
          onPress={handleTermsToggle}
          accessibilityRole="checkbox"
          accessibilityState={{ checked: termsAccepted }}
          style={[styles.checkboxContainer, termsAccepted && styles.checkboxContainerActive]}
          testID="terms-checkbox"
        >
          <RNView style={[styles.checkboxBox, termsAccepted && styles.checkboxBoxActive]}>
            {termsAccepted ? <Feather name="check" size={14} color="#FFFFFF" /> : null}
          </RNView>
          <Text style={styles.checkboxLabel}>
            He leído y acepto los <Text style={styles.linkText}>términos, condiciones y aviso educativo de IA</Text>.
          </Text>
        </Pressable>

        {/* Checkbox 2: Medical Data */}
        <Pressable
          onPress={handleMedicalToggle}
          accessibilityRole="checkbox"
          accessibilityState={{ checked: medicalAccepted }}
          style={[styles.checkboxContainer, medicalAccepted && styles.checkboxContainerActive]}
          testID="medical-checkbox"
        >
          <RNView style={[styles.checkboxBox, medicalAccepted && styles.checkboxBoxActive]}>
            {medicalAccepted ? <Feather name="check" size={14} color="#FFFFFF" /> : null}
          </RNView>
          <Text style={styles.checkboxLabel}>
            Autorizo el tratamiento de mis <Text style={styles.boldText}>datos y políticas de uso de IA</Text> conforme a la política de privacidad.
          </Text>
        </Pressable>
      </RNView>
    </OnboardingScreenFrame>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    borderWidth: 1,
    borderColor: '#F1F5F9',
    padding: 20,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.04,
    shadowRadius: 12,
    elevation: 2,
    gap: 16,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  cardTitle: {
    fontWeight: '700',
    fontSize: 18,
    color: '#0F172A',
  },
  termsScrollBox: {
    height: 220,
    backgroundColor: '#F8FAFC',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  termsScrollInner: {
    gap: 10,
    paddingBottom: 8,
  },
  termSectionTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#1E293B',
    marginTop: 4,
  },
  termsParagraph: {
    fontSize: 13,
    lineHeight: 19,
    color: '#475569',
  },
  termsClosing: {
    fontStyle: 'italic',
    color: '#64748B',
    marginTop: 6,
  },
  checkboxContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 16,
    padding: 14,
    gap: 12,
  },
  checkboxContainerActive: {
    backgroundColor: '#F0F9FF',
    borderColor: '#BAE6FD',
  },
  checkboxBox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: '#94A3B8',
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 2,
  },
  checkboxBoxActive: {
    backgroundColor: '#0284C7',
    borderColor: '#0284C7',
  },
  checkboxLabel: {
    flex: 1,
    fontSize: 13,
    lineHeight: 18,
    color: '#334155',
  },
  linkText: {
    color: '#0284C7',
    fontWeight: '600',
    textDecorationLine: 'underline',
  },
  boldText: {
    fontWeight: '700',
    color: '#0F172A',
  },
});
