import React from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  View as RNView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Feather, Ionicons } from '@expo/vector-icons';
import { Button, Text, useCreciendoTheme } from '../../../ui';

export interface OnboardingScreenFrameProps {
  headerTitle?: string;
  step?: number;
  totalSteps?: number;
  progressPercent?: number;
  title?: string;
  subtitle?: string;
  onBack?: () => void;
  onContinue?: () => void;
  continueText?: string;
  continueDisabled?: boolean;
  continueLoading?: boolean;
  testID?: string;
  showProgress?: boolean;
  children: React.ReactNode;
}

export function OnboardingProgress({ step, totalSteps = 5, progressPercent }: Pick<OnboardingScreenFrameProps, 'step' | 'totalSteps' | 'progressPercent'>) {
  const calculatedPercent = progressPercent ?? (step !== undefined && totalSteps > 0 ? Math.round(step / totalSteps * 100) : 20);
  return (
    <RNView style={styles.progressContainer}>
      <RNView style={styles.progressBarTrack}>
        <RNView style={[styles.progressBarFill, { width: `${Math.min(Math.max(calculatedPercent, 5), 100)}%` }]} />
      </RNView>
      {step !== undefined && (
        <RNView style={styles.stepBadgeRow}>
          <Text variant="caption" style={styles.stepText}>PASO {step} DE {totalSteps}</Text>
          {calculatedPercent > 0 && (
            <RNView style={styles.percentPill}>
              <Text variant="caption" style={styles.percentPillText}>{calculatedPercent}% completado</Text>
            </RNView>
          )}
        </RNView>
      )}
    </RNView>
  );
}

export const OnboardingScreenFrame: React.FC<OnboardingScreenFrameProps> = ({
  headerTitle = 'Perfil Del Niño',
  step,
  totalSteps = 5,
  progressPercent,
  title,
  subtitle,
  onBack,
  onContinue,
  continueText = 'Continuar',
  continueDisabled = false,
  continueLoading = false,
  testID,
  showProgress = true,
  children,
}) => {
  const theme = useCreciendoTheme();

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.background }]} testID={testID}>
      {/* Top Header Bar */}
      <RNView style={[styles.headerBar, { borderBottomColor: theme.border }]}>
        {onBack ? (
          <TouchableOpacity
            onPress={onBack}
            accessibilityRole="button"
            accessibilityLabel="Volver"
            style={styles.backButton}
            hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
          >
            <Ionicons name="chevron-back" size={24} color="#0F172A" />
          </TouchableOpacity>
        ) : (
          <RNView style={styles.backPlaceholder} />
        )}
        <Text variant="bodyLarge" style={styles.headerTitleText}>
          {headerTitle}
        </Text>
        <RNView style={styles.backPlaceholder} />
      </RNView>

      {/* Progress Bar & Step Badge */}
      {showProgress && <OnboardingProgress step={step} totalSteps={totalSteps} progressPercent={progressPercent} />}

      {/* Scrollable Content Body */}
      <KeyboardAvoidingView
        style={styles.flexOne}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 16 : 0}
      >
        <ScrollView
          style={styles.flexOne}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {title ? (
            <RNView style={styles.titleGroup}>
              <Text variant="titleLarge" style={styles.mainTitle}>
                {title}
              </Text>
              {subtitle ? (
                <Text variant="bodyMedium" style={styles.subtitleText}>
                  {subtitle}
                </Text>
              ) : null}
            </RNView>
          ) : null}

          <RNView style={styles.body}>{children}</RNView>
        </ScrollView>

        {/* Floating Bottom Action Button */}
        {onContinue ? (
          <RNView style={[styles.footerContainer, { backgroundColor: theme.background }]}>
            <Button
              onPress={onContinue}
              disabled={continueDisabled || continueLoading}
              loading={continueLoading}
              variant="default"
              fullWidth
              style={styles.continueButton}
              testID="continue-button"
            >
              <RNView style={styles.buttonInnerRow}>
                <Text style={styles.continueButtonText}>{continueText}</Text>
                {!continueLoading ? (
                  <Feather name="arrow-right" size={18} color="#FFFFFF" style={styles.arrowIcon} />
                ) : null}
              </RNView>
            </Button>
          </RNView>
        ) : null}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  flexOne: {
    flex: 1,
  },
  headerBar: {
    height: 52,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'flex-start',
  },
  backPlaceholder: {
    width: 40,
  },
  headerTitleText: {
    fontWeight: '700',
    fontSize: 17,
    color: '#0F172A',
  },
  progressContainer: {
    paddingHorizontal: 24,
    paddingTop: 8,
    paddingBottom: 12,
  },
  progressBarTrack: {
    height: 6,
    borderRadius: 3,
    backgroundColor: '#E2E8F0',
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: '#0284C7',
    borderRadius: 3,
  },
  stepBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  stepText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#64748B',
    letterSpacing: 0.5,
  },
  percentPill: {
    backgroundColor: '#E0F2FE',
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 12,
  },
  percentPillText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#0284C7',
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingTop: 12,
    paddingBottom: 24,
  },
  titleGroup: {
    marginBottom: 24,
    gap: 8,
  },
  mainTitle: {
    fontWeight: '800',
    fontSize: 26,
    lineHeight: 32,
    color: '#0F172A',
    letterSpacing: -0.3,
  },
  subtitleText: {
    fontSize: 15,
    lineHeight: 22,
    color: '#64748B',
  },
  body: {
    flex: 1,
  },
  footerContainer: {
    paddingHorizontal: 24,
    paddingVertical: 16,
  },
  continueButton: {
    height: 52,
    borderRadius: 14,
    backgroundColor: '#0284C7',
    shadowColor: '#0284C7',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  buttonInnerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  continueButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  arrowIcon: {
    marginLeft: 8,
  },
});
