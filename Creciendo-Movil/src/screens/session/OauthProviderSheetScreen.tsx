import React, { useState } from 'react';
import { StyleSheet, TouchableOpacity } from 'react-native';
import { Button, Text, View } from '../../ui';
import { AuthScreenFrame } from '../../modules/session/components/AuthScreenFrame';

export type OAuthProvider = 'google' | 'apple';

export interface OauthProviderSheetScreenProps {
  onSelectProvider?: (provider: OAuthProvider) => Promise<void>;
  onNavigateSignIn?: () => void;
}

export const OauthProviderSheetScreen: React.FC<OauthProviderSheetScreenProps> = ({
  onSelectProvider,
  onNavigateSignIn,
}) => {
  const [loadingProvider, setLoadingProvider] = useState<OAuthProvider | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleProviderSelect = (provider: OAuthProvider) => {
    setError(null);
    if (!onSelectProvider) return;

    setLoadingProvider(provider);
    Promise.resolve(onSelectProvider(provider))
      .catch((err: any) => {
        if (err.name === 'UserCancellationError' || err.message?.includes('cancel')) {
          setError('El inicio de sesión fue cancelado.');
        } else {
          setError(err.message || 'Error al conectar con el proveedor seleccionado.');
        }
      })
      .finally(() => {
        setLoadingProvider(null);
      });
  };

  return (
    <AuthScreenFrame
      title="Continuar con Proveedor"
      subtitle="Elige un proveedor seguro para autenticarte como guardián"
      error={error}
      testID="oauth-provider-sheet"
      footer={
        <View style={styles.footerRow}>
          <TouchableOpacity onPress={onNavigateSignIn} accessibilityRole="button">
            <Text variant="bodyMedium" colorRole="action" style={styles.linkText}>
              Usar correo y contraseña en su lugar
            </Text>
          </TouchableOpacity>
        </View>
      }
    >
      <View style={styles.providersContainer}>
        <Button
          onPress={() => handleProviderSelect('google')}
          loading={loadingProvider === 'google'}
          disabled={loadingProvider !== null}
          variant="outline"
          fullWidth
          testID="google-provider-button"
        >
          Continuar con Google
        </Button>

        <Button
          onPress={() => handleProviderSelect('apple')}
          loading={loadingProvider === 'apple'}
          disabled={loadingProvider !== null}
          variant="outline"
          fullWidth
          testID="apple-provider-button"
        >
          Continuar con Apple
        </Button>
      </View>
    </AuthScreenFrame>
  );
};

const styles = StyleSheet.create({
  providersContainer: {
    gap: 16,
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  linkText: {
    fontWeight: '600',
  },
});
