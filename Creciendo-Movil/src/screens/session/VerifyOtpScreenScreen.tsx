import React, { useCallback, useState } from 'react';
import { StyleSheet, TouchableOpacity } from 'react-native';
import { Button, Input, Text, View } from '../../ui';
import { AuthScreenFrame } from '../../modules/session/components/AuthScreenFrame';
import { useCooldown } from '../../modules/session/hooks/useCooldown';

export interface VerifyOtpScreenScreenProps {
  email?: string;
  onVerifyOtp?: (code: string) => Promise<void>;
  onResendOtp?: () => Promise<void>;
  onNavigateSignIn?: () => void;
}

export const VerifyOtpScreenScreen: React.FC<VerifyOtpScreenScreenProps> = ({
  email = 'tu@correo.com',
  onVerifyOtp,
  onResendOtp,
  onNavigateSignIn,
}) => {
  const [otpCode, setOtpCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { secondsLeft, isRunning, start: startCooldown } = useCooldown(60);

  const executeVerify = useCallback(
    async (codeToVerify?: string) => {
      const code = codeToVerify ?? otpCode;
      if (!code || code.trim().length !== 6) {
        setError('Por favor ingresa el código de 6 dígitos.');
        return;
      }

      setError(null);
      if (!onVerifyOtp) return;

      setLoading(true);
      try {
        await onVerifyOtp(code.trim());
      } catch (err: any) {
        setError(err?.message || 'Código de verificación inválido o expirado.');
      } finally {
        setLoading(false);
      }
    },
    [otpCode, onVerifyOtp]
  );

  const handleOtpChange = (val: string) => {
    const cleaned = val.replace(/[^0-9]/g, '').slice(0, 6);
    setOtpCode(cleaned);
    setError(null);
    if (cleaned.length === 6) {
      executeVerify(cleaned);
    }
  };

  const handleResend = async () => {
    if (isRunning || loading) return;
    setError(null);
    setLoading(true);
    try {
      if (onResendOtp) {
        await onResendOtp();
      }
      startCooldown(60);
    } catch (err: any) {
      setError(err?.message || 'Error al reenviar código.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthScreenFrame
      title="Verificar Código OTP"
      subtitle={`Ingresa el código enviado a ${email}`}
      error={error}
      testID="verify-otp-screen"
      footer={
        <View style={styles.footerRow}>
          <TouchableOpacity onPress={onNavigateSignIn} accessibilityRole="button" disabled={loading}>
            <Text variant="bodyMedium" colorRole="action" style={styles.linkText}>
              Volver a Iniciar Sesión
            </Text>
          </TouchableOpacity>
        </View>
      }
    >
      <View style={styles.formContainer}>
        <Input
          label="Código de 6 dígitos"
          value={otpCode}
          onChangeText={handleOtpChange}
          placeholder="123456"
          keyboardType="number-pad"
          maxLength={6}
          editable={!loading}
          testID="otp-input"
        />

        <Button
          onPress={() => executeVerify()}
          loading={loading}
          disabled={loading || otpCode.length !== 6}
          variant="default"
          fullWidth
          style={styles.submitButton}
          testID="submit-button"
        >
          {loading ? 'Verificando...' : 'Verificar Código'}
        </Button>

        <TouchableOpacity
          onPress={handleResend}
          disabled={isRunning || loading}
          accessibilityRole="button"
          style={styles.resendButton}
          testID="resend-button"
        >
          <Text variant="caption" colorRole={isRunning ? 'muted' : 'action'}>
            {isRunning ? `Reenviar código en ${secondsLeft}s` : '¿No recibiste el código? Reenviar'}
          </Text>
        </TouchableOpacity>
      </View>
    </AuthScreenFrame>
  );
};

const styles = StyleSheet.create({
  formContainer: {
    gap: 16,
  },
  submitButton: {
    marginTop: 8,
  },
  resendButton: {
    alignSelf: 'center',
    marginTop: 12,
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  linkText: {
    fontWeight: '600',
  },
});
