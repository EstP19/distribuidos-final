import React, { useState } from 'react';
import { Pressable, StyleSheet, TouchableOpacity, View as RNView } from 'react-native';
import { Button, Input, Text, View, useCreciendoTheme } from '../../ui';
import { AuthScreenFrame } from '../../modules/session/components/AuthScreenFrame';
import { useAuthForm } from '../../modules/session/hooks/useAuthForm';
import {
  ArrowRightIcon,
  EyeIcon,
  LockIcon,
  MailIcon,
  WavingHandBadge,
  GoogleGIcon,
  AppleLogoIcon,
} from '../../ui/native-auth-icons';

export interface SignInScreenScreenProps {
  onSignIn?: (email: string, pass: string) => Promise<void>;
  onGoogleSignIn?: () => Promise<void>;
  onAppleSignIn?: () => Promise<void>;
  onNavigateSignUp?: () => void;
  onNavigateForgotPassword?: () => void;
  onNavigateMagicLink?: () => void;
  onBack?: () => void;
}

export const SignInScreenScreen: React.FC<SignInScreenScreenProps> = ({
  onSignIn,
  onGoogleSignIn,
  onAppleSignIn,
  onNavigateSignUp,
  onNavigateForgotPassword,
  onNavigateMagicLink,
  onBack,
}) => {
  const theme = useCreciendoTheme();
  const [showPassword, setShowPassword] = useState(false);
  const [socialLoading, setSocialLoading] = useState<'google' | 'apple' | null>(null);

  const { values, setValue, loading, error, handleSubmit, setError } = useAuthForm({
    initialValues: { email: '', password: '' },
    validate: ({ email, password }) => {
      const trimmedEmail = email.trim();
      if (!trimmedEmail || !trimmedEmail.includes('@')) {
        return 'Por favor ingresa un correo electrónico válido.';
      }
      if (!password || password.length < 6) {
        return 'La contraseña debe tener al menos 6 caracteres.';
      }
      return null;
    },
    onSubmit: async ({ email, password }) => {
      if (!onSignIn) return;
      await onSignIn(email.trim(), password);
    },
  });

  const handleGoogleSignIn = async () => {
    if (!onGoogleSignIn) return;
    setError(null);
    setSocialLoading('google');
    try {
      await onGoogleSignIn();
    } catch (err: any) {
      if (!err?.message?.includes('cancel')) {
        setError(err?.message || 'Error al iniciar sesión con Google.');
      }
    } finally {
      setSocialLoading(null);
    }
  };

  const handleAppleSignIn = async () => {
    if (!onAppleSignIn) return;
    setError(null);
    setSocialLoading('apple');
    try {
      await onAppleSignIn();
    } catch (err: any) {
      if (!err?.message?.includes('cancel')) {
        setError(err?.message || 'Error al iniciar sesión con Apple.');
      }
    } finally {
      setSocialLoading(null);
    }
  };

  return (
    <AuthScreenFrame
      title="¡Qué bueno verte de nuevo!"
      subtitle="Ingresa tus datos para continuar explorando experiencias únicas."
      badge={<WavingHandBadge />}
      headerAlign="center"
      error={error}
      onBack={onBack}
      testID="sign-in-screen"
      footer={
        <View style={styles.footerRow}>
          <Text variant="bodyMedium" style={{ color: theme.textSecondary }}>
            ¿Aún no tienes cuenta?{' '}
          </Text>
          <TouchableOpacity
            onPress={onNavigateSignUp}
            accessibilityRole="button"
            disabled={loading || socialLoading !== null}
            style={styles.linkTouch}
          >
            <Text variant="bodyMedium" style={[styles.linkText, { color: theme.actionPrimary }]}>
              Regístrate aquí
            </Text>
          </TouchableOpacity>
        </View>
      }
    >
      <View style={styles.formContainer}>
        {/* Social Buttons */}
        <View style={styles.socialButtonsGroup}>
          <TouchableOpacity
            testID="google-sign-in-button"
            style={[styles.socialBtn, socialLoading === 'google' && { opacity: 0.7 }]}
            activeOpacity={0.8}
            onPress={handleGoogleSignIn}
            disabled={loading || socialLoading !== null}
          >
            <GoogleGIcon size={19} />
            <Text style={styles.socialBtnText}>
              {socialLoading === 'google' ? 'Conectando con Google...' : 'Continuar con Google'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            testID="apple-sign-in-button"
            style={[styles.socialBtn, socialLoading === 'apple' && { opacity: 0.7 }]}
            activeOpacity={0.8}
            onPress={handleAppleSignIn}
            disabled={loading || socialLoading !== null}
          >
            <AppleLogoIcon size={19} color="#0F172A" />
            <Text style={styles.socialBtnText}>
              {socialLoading === 'apple' ? 'Conectando con Apple...' : 'Continuar con Apple'}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Divider */}
        <View style={styles.dividerRow}>
          <View style={styles.dividerLine} />
          <Text variant="caption" style={{ color: theme.textSecondary }}>o con tu correo</Text>
          <View style={styles.dividerLine} />
        </View>

        <Input
          value={values.email}
          onChangeText={(val) => setValue('email', val)}
          placeholder="Correo electrónico"
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          editable={!loading && socialLoading === null}
          leftIcon={<MailIcon color={theme.textMuted} />}
          testID="email-input"
          containerStyle={styles.inputSpacing}
        />

        <Input
          value={values.password}
          onChangeText={(val) => setValue('password', val)}
          placeholder="Contraseña"
          secureTextEntry={!showPassword}
          editable={!loading && socialLoading === null}
          leftIcon={<LockIcon color={theme.textMuted} />}
          rightComponent={
            <Pressable
              onPress={() => setShowPassword((prev) => !prev)}
              accessibilityRole="button"
              accessibilityLabel={showPassword ? 'Ocultar contraseña' : 'Ver contraseña'}
              style={styles.eyeButton}
            >
              <EyeIcon visible={showPassword} color={theme.textMuted} />
            </Pressable>
          }
          testID="password-input"
          containerStyle={styles.inputSpacing}
        />

        <TouchableOpacity
          style={styles.forgotPasswordButton}
          onPress={onNavigateForgotPassword}
          accessibilityRole="button"
          disabled={loading || socialLoading !== null}
        >
          <Text variant="caption" style={[styles.forgotPasswordText, { color: theme.actionPrimary }]}>
            ¿Olvidaste tu contraseña?
          </Text>
        </TouchableOpacity>

        <Button
          onPress={handleSubmit}
          loading={loading}
          disabled={loading || socialLoading !== null}
          variant="default"
          fullWidth
          style={styles.submitButton}
          testID="submit-button"
        >
          <RNView style={styles.buttonContentRow}>
            <Text style={styles.submitButtonText}>Ingresar</Text>
            {!loading ? <ArrowRightIcon /> : null}
          </RNView>
        </Button>

        {onNavigateMagicLink ? (
          <Button
            onPress={onNavigateMagicLink}
            variant="ghost"
            fullWidth
            disabled={loading || socialLoading !== null}
            style={styles.magicLinkButton}
          >
            Ingresar con Enlace Mágico
          </Button>
        ) : null}
      </View>
    </AuthScreenFrame>
  );
};

const styles = StyleSheet.create({
  formContainer: {
    width: '100%',
  },
  socialButtonsGroup: {
    gap: 10,
    marginBottom: 12,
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
    marginLeft: -19,
  },
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginVertical: 10,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: '#E2E8F0',
  },
  inputSpacing: {
    marginVertical: 6,
  },

  eyeButton: {
    padding: 6,
    justifyContent: 'center',
    alignItems: 'center',
  },
  forgotPasswordButton: {
    alignSelf: 'flex-end',
    marginTop: 6,
    marginBottom: 16,
    paddingVertical: 4,
  },
  forgotPasswordText: {
    fontWeight: '500',
    fontSize: 13,
  },
  submitButton: {
    height: 52,
    borderRadius: 14,
    backgroundColor: '#0284C7',
    shadowColor: '#0284C7',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  buttonContentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  submitButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  magicLinkButton: {
    marginTop: 8,
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  linkTouch: {
    paddingVertical: 4,
  },
  linkText: {
    fontWeight: '700',
  },
});

