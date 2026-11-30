import React from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  View as RNView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Text, View, useCreciendoTheme } from '../../../ui';
import { BackArrowIcon } from '../../../ui/native-auth-icons';

export interface AuthScreenFrameProps {
  title: string;
  subtitle?: string;
  error?: string | null;
  children: React.ReactNode;
  footer?: React.ReactNode;
  onBack?: () => void;
  badge?: React.ReactNode;
  headerAlign?: 'center' | 'left';
  testID?: string;
}

export const AuthScreenFrame: React.FC<AuthScreenFrameProps> = ({
  title,
  subtitle,
  error,
  children,
  footer,
  onBack,
  badge,
  headerAlign = 'center',
  testID = 'auth-screen-frame',
}) => {
  const theme = useCreciendoTheme();
  const isCentered = headerAlign === 'center';

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.background }]} testID={testID}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.flex}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          bounces={false}
        >
          {onBack ? (
            <RNView style={styles.topNavigation}>
              <Pressable
                onPress={onBack}
                accessibilityRole="button"
                accessibilityLabel="Volver atrás"
                style={({ pressed }) => [
                  styles.backButton,
                  {
                    backgroundColor: theme.surface,
                    borderColor: theme.border,
                  },
                  pressed && styles.backButtonPressed,
                ]}
                testID="auth-back-button"
              >
                <BackArrowIcon color={theme.textPrimary} />
              </Pressable>
            </RNView>
          ) : (
            <RNView style={styles.topNavigationPlaceholder} />
          )}

          {badge ? <RNView style={styles.badgeContainer}>{badge}</RNView> : null}

          <RNView style={[styles.header, isCentered ? styles.headerCentered : styles.headerLeft]}>
            <Text
              variant="titleLarge"
              style={[
                styles.title,
                { color: theme.textPrimary, textAlign: isCentered ? 'center' : 'left' },
              ]}
            >
              {title}
            </Text>
            {subtitle ? (
              <Text
                variant="bodyMedium"
                style={[
                  styles.subtitle,
                  { color: theme.textMuted, textAlign: isCentered ? 'center' : 'left' },
                ]}
              >
                {subtitle}
              </Text>
            ) : null}
          </RNView>

          {error ? (
            <View style={styles.errorBox} testID={`${testID}-error`}>
              <Text variant="caption" colorRole="error" style={styles.errorText}>
                {error}
              </Text>
            </View>
          ) : null}

          <View style={styles.body}>{children}</View>

          {footer ? <View style={styles.footer}>{footer}</View> : null}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  flex: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingTop: 8,
    paddingBottom: 28,
    justifyContent: 'space-between',
  },
  topNavigation: {
    alignSelf: 'flex-start',
    marginBottom: 12,
    zIndex: 10,
  },
  topNavigationPlaceholder: {
    height: 16,
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  backButtonPressed: {
    opacity: 0.7,
    transform: [{ scale: 0.95 }],
  },
  badgeContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 4,
  },
  header: {
    marginBottom: 24,
  },
  headerCentered: {
    alignItems: 'center',
  },
  headerLeft: {
    alignItems: 'flex-start',
  },
  title: {
    fontWeight: '800',
    fontSize: 26,
    lineHeight: 32,
    marginBottom: 8,
    letterSpacing: -0.3,
  },
  subtitle: {
    lineHeight: 22,
    fontSize: 14,
  },
  errorBox: {
    backgroundColor: '#FEE2E2',
    borderWidth: 1,
    borderColor: '#FECACA',
    borderRadius: 12,
    padding: 12,
    marginBottom: 16,
  },
  errorText: {
    fontWeight: '500',
  },
  body: {
    width: '100%',
  },
  footer: {
    marginTop: 24,
    alignItems: 'center',
  },
});

