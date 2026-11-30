import React, { useState } from 'react';
import {
  StyleSheet,
  View as RNView,
  TouchableOpacity,
  ScrollView,
  TextInput,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Feather, Ionicons } from '@expo/vector-icons';
import { Text } from '../../ui';
import { GoogleGIcon, AppleLogoIcon } from '../../ui/native-auth-icons';
import { AIConsentService } from '../../services/ai-consent-service';

export interface SignUpScreenScreenProps {
  onSignUp?: (email: string, pass: string, fullName?: string, country?: string, acceptAiTerms?: boolean) => Promise<void>;
  onGoogleSignUp?: () => Promise<void>;
  onAppleSignUp?: () => Promise<void>;
  onNavigateSignIn?: () => void;
  onBack?: () => void;
}

export const SignUpScreenScreen: React.FC<SignUpScreenScreenProps> = ({
  onSignUp,
  onGoogleSignUp,
  onAppleSignUp,
  onNavigateSignIn,
  onBack,
}) => {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [country] = useState('Colombia');
  const [acceptTerms, setAcceptTerms] = useState(true);
  const [acceptPrivacy, setAcceptPrivacy] = useState(true);
  const [acceptAiTerms, setAcceptAiTerms] = useState(true);
  const [loading, setLoading] = useState(false);
  const [socialLoading, setSocialLoading] = useState<'google' | 'apple' | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isCreated, setIsCreated] = useState(false);

  const handleGoogleSignUp = async () => {
    if (!onGoogleSignUp) return;
    setError(null);
    setSocialLoading('google');
    try {
      await onGoogleSignUp();
    } catch (err: any) {
      if (!err?.message?.includes('cancel')) {
        setError(err?.message || 'Error al iniciar con Google.');
      }
    } finally {
      setSocialLoading(null);
    }
  };

  const handleAppleSignUp = async () => {
    if (!onAppleSignUp) return;
    setError(null);
    setSocialLoading('apple');
    try {
      await onAppleSignUp();
    } catch (err: any) {
      if (!err?.message?.includes('cancel')) {
        setError(err?.message || 'Error al iniciar con Apple.');
      }
    } finally {
      setSocialLoading(null);
    }
  };

  const handleCreateAccount = async () => {
    if (!email.trim() || !email.includes('@')) {
      setError('Por favor ingresa un correo electrónico válido.');
      return;
    }
    if (!acceptTerms || !acceptPrivacy) {
      setError('Debes aceptar los Términos y la Política de privacidad.');
      return;
    }

    setError(null);
    setLoading(true);

    try {
      // Auto-generate password if not entered, or use user password
      const securePassword = password.trim() || `Crec_${Date.now()}_!Aa1`;
      await AIConsentService.saveAIConsent(acceptAiTerms);
      if (onSignUp) {
        await onSignUp(email.trim(), securePassword, fullName.trim(), country, acceptAiTerms);
      }
      setIsCreated(true);
    } catch (err: any) {
      setError(err?.message || 'Error al crear la cuenta.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} testID="sign-up-screen">
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        {/* App Bar */}
        <RNView style={styles.appBar}>
          <TouchableOpacity
            style={styles.iconBtn}
            onPress={onBack || onNavigateSignIn}
            accessibilityRole="button"
            accessibilityLabel="Atrás"
          >
            <Feather name="chevron-left" size={24} color="#0F172A" />
          </TouchableOpacity>
          <Text style={styles.appBarTitle}>Crear cuenta</Text>
          <RNView style={styles.appBarSpacer} />
        </RNView>

        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Subtitle */}
          <Text style={styles.subtitle}>
            Tu cuenta guarda la información de todos tus hijos y la recuperas si cambias de teléfono.
          </Text>

          {/* Social Buttons */}
          <RNView style={styles.socialButtonsGroup}>
            <TouchableOpacity
              testID="google-sign-up-button"
              style={[styles.socialBtn, socialLoading === 'google' && { opacity: 0.7 }]}
              activeOpacity={0.8}
              onPress={handleGoogleSignUp}
              disabled={loading || socialLoading !== null}
            >
              <GoogleGIcon size={19} />
              <Text style={styles.socialBtnText}>
                {socialLoading === 'google' ? 'Conectando con Google...' : 'Continuar con Google'}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              testID="apple-sign-up-button"
              style={[styles.socialBtn, socialLoading === 'apple' && { opacity: 0.7 }]}
              activeOpacity={0.8}
              onPress={handleAppleSignUp}
              disabled={loading || socialLoading !== null}
            >
              <AppleLogoIcon size={19} color="#0F172A" />
              <Text style={styles.socialBtnText}>
                {socialLoading === 'apple' ? 'Conectando con Apple...' : 'Continuar con Apple'}
              </Text>
            </TouchableOpacity>
          </RNView>


          {/* Divider */}
          <RNView style={styles.dividerRow}>
            <RNView style={styles.dividerLine} />
            <Text style={styles.dividerText}>o con tu correo</Text>
            <RNView style={styles.dividerLine} />
          </RNView>

          {/* Error message */}
          {error ? <Text style={styles.errorText}>{error}</Text> : null}

          {/* Fields */}
          <RNView style={styles.fieldGroup}>
            {/* Name */}
            <RNView style={styles.field}>
              <Text style={styles.fieldLabel}>Tu nombre</Text>
              <RNView style={styles.inputBox}>
                <TextInput
                  testID="fullname-input"
                  value={fullName}
                  onChangeText={setFullName}
                  placeholder="Nombre y apellido"
                  placeholderTextColor="#94A3B8"
                  style={styles.textInput}
                  autoCapitalize="words"
                />
              </RNView>
            </RNView>

            {/* Email */}
            <RNView style={styles.field}>
              <Text style={styles.fieldLabel}>Correo electrónico</Text>
              <RNView style={styles.inputBox}>
                <TextInput
                  testID="email-input"
                  value={email}
                  onChangeText={setEmail}
                  placeholder="tucorreo@ejemplo.com"
                  placeholderTextColor="#94A3B8"
                  style={styles.textInput}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                />
                <Feather name="mail" size={18} color="#94A3B8" />
              </RNView>
            </RNView>

            {/* Password (optional/custom) */}
            <RNView style={styles.field}>
              <Text style={styles.fieldLabel}>Contraseña</Text>
              <RNView style={styles.inputBox}>
                <TextInput
                  testID="password-input"
                  value={password}
                  onChangeText={setPassword}
                  placeholder="Contraseña segura"
                  placeholderTextColor="#94A3B8"
                  style={styles.textInput}
                  secureTextEntry
                />
                <Feather name="lock" size={18} color="#94A3B8" />
              </RNView>
            </RNView>

            {/* Country */}
            <RNView style={styles.field}>
              <Text style={styles.fieldLabel}>País</Text>
              <TouchableOpacity activeOpacity={0.8} style={styles.inputBox}>
                <Text style={styles.countryValue}>{country}</Text>
                <Feather name="chevron-right" size={18} color="#94A3B8" />
              </TouchableOpacity>
              <Text style={styles.hintText}>
                Define el calendario de vacunación que verás.
              </Text>
            </RNView>
          </RNView>

          {/* Checkboxes */}
          <RNView style={styles.checkboxesContainer}>
            <RNView style={styles.checkboxRow}>
              <TouchableOpacity
                style={styles.checkTouchArea}
                activeOpacity={0.7}
                onPress={() => setAcceptTerms(!acceptTerms)}
              >
                <RNView style={[styles.checkBox, acceptTerms && styles.checkBoxOn]}>
                  {acceptTerms ? <Feather name="check" size={14} color="#FFFFFF" /> : null}
                </RNView>
              </TouchableOpacity>
              <Text style={styles.checkboxText}>
                Acepto los{' '}
                <Text
                  style={styles.checkboxBoldLink}
                  onPress={() => AIConsentService.openTermsAndConditions()}
                >
                  Términos y condiciones
                </Text>
              </Text>
            </RNView>

            <RNView style={styles.checkboxRow}>
              <TouchableOpacity
                style={styles.checkTouchArea}
                activeOpacity={0.7}
                onPress={() => setAcceptPrivacy(!acceptPrivacy)}
              >
                <RNView style={[styles.checkBox, acceptPrivacy && styles.checkBoxOn]}>
                  {acceptPrivacy ? <Feather name="check" size={14} color="#FFFFFF" /> : null}
                </RNView>
              </TouchableOpacity>
              <Text style={styles.checkboxText}>
                Acepto la{' '}
                <Text
                  style={styles.checkboxBoldLink}
                  onPress={() => AIConsentService.openTermsAndConditions()}
                >
                  Política de privacidad
                </Text>
              </Text>
            </RNView>

            <RNView style={styles.checkboxRow}>
              <TouchableOpacity
                style={styles.checkTouchArea}
                activeOpacity={0.7}
                onPress={() => setAcceptAiTerms(!acceptAiTerms)}
              >
                <RNView style={[styles.checkBox, acceptAiTerms && styles.checkBoxOn]}>
                  {acceptAiTerms ? <Feather name="check" size={14} color="#FFFFFF" /> : null}
                </RNView>
              </TouchableOpacity>
              <Text style={styles.checkboxText}>
                Acepto el uso de{' '}
                <Text
                  style={styles.checkboxBoldLink}
                  onPress={() => AIConsentService.openAIEducationalPolicy()}
                >
                  IA para fines educativos
                </Text>
              </Text>
            </RNView>
          </RNView>

          {/* Success confirmation */}
          {isCreated ? (
            <Text style={styles.successText}>¡Cuenta creada!</Text>
          ) : null}

          {/* Submit Button */}
          <TouchableOpacity
            testID="submit-button"
            style={[styles.submitButton, loading && { opacity: 0.7 }]}
            activeOpacity={0.85}
            onPress={handleCreateAccount}
            disabled={loading}
          >
            <Text style={styles.submitButtonText}>
              {loading ? 'Creando cuenta...' : 'Crear cuenta'}
            </Text>
          </TouchableOpacity>

          {/* Sign in alternative link */}
          <RNView style={styles.signInRow}>
            <Text style={styles.signInLabel}>¿Ya tienes cuenta? </Text>
            <TouchableOpacity onPress={onNavigateSignIn}>
              <Text style={styles.signInLink}>Inicia sesión</Text>
            </TouchableOpacity>
          </RNView>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  appBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  appBarTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#0F172A',
  },
  appBarSpacer: {
    width: 40,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingTop: 16,
    paddingBottom: 36,
    gap: 16,
  },
  subtitle: {
    fontSize: 14,
    lineHeight: 20,
    color: '#64748B',
    marginBottom: 2,
  },
  socialButtonsGroup: {
    gap: 10,
  },
  socialBtn: {
    height: 48,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    backgroundColor: '#FFFFFF',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 18,
  },
  socialBtnText: {
    flex: 1,
    textAlign: 'center',
    fontSize: 14,
    fontWeight: '600',
    color: '#1E293B',
    marginLeft: -19, // Centers text visually taking icon into account
  },
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginVertical: 4,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: '#E2E8F0',
  },
  dividerText: {
    fontSize: 12,
    color: '#64748B',
  },
  errorText: {
    color: '#DC2626',
    fontSize: 13,
    backgroundColor: '#FEE2E2',
    padding: 10,
    borderRadius: 8,
  },
  successText: {
    color: '#059669',
    fontSize: 14,
    fontWeight: '700',
    textAlign: 'center',
    backgroundColor: '#D1FAE5',
    padding: 10,
    borderRadius: 8,
  },
  fieldGroup: {
    gap: 14,
  },
  field: {
    gap: 6,
  },
  fieldLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#334155',
  },
  inputBox: {
    height: 48,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    backgroundColor: '#F8FAFC',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
  },
  textInput: {
    flex: 1,
    fontSize: 14,
    color: '#0F172A',
    height: '100%',
  },
  countryValue: {
    fontSize: 14,
    fontWeight: '500',
    color: '#0F172A',
  },
  hintText: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 2,
  },
  checkboxesContainer: {
    gap: 10,
    marginTop: 4,
  },
  checkboxRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  checkTouchArea: {
    padding: 2,
  },
  checkBox: {
    width: 20,
    height: 20,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: '#CBD5E1',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
  },
  checkBoxOn: {
    backgroundColor: '#0284C7',
    borderColor: '#0284C7',
  },
  checkboxText: {
    fontSize: 13,
    color: '#334155',
  },
  checkboxBoldLink: {
    color: '#0284C7',
    fontWeight: '600',
  },
  submitButton: {
    height: 50,
    borderRadius: 14,
    backgroundColor: '#0284C7',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 6,
    shadowColor: '#0284C7',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 3,
  },
  submitButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  signInRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 10,
  },
  signInLabel: {
    fontSize: 13,
    color: '#64748B',
  },
  signInLink: {
    fontSize: 13,
    fontWeight: '700',
    color: '#0284C7',
  },
});
