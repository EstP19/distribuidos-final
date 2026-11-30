import React from 'react';
import { StyleSheet, View as RNView, Image, TouchableOpacity, Dimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Defs, LinearGradient as SvgLinearGradient, Stop, Rect } from 'react-native-svg';
import { Text } from '../../ui';

export interface WelcomeScreenScreenProps {
  onContinue?: () => void;
}

const { width } = Dimensions.get('window');

export const WelcomeScreenScreen: React.FC<WelcomeScreenScreenProps> = ({
  onContinue,
}) => {
  return (
    <SafeAreaView style={styles.safeArea} testID="welcome-screen">
      {/* Background Gradient: 170deg from brand-100 (#E0F2FE) to surface (#FFFFFF) 62% */}
      <RNView style={StyleSheet.absoluteFill} pointerEvents="none">
        <Svg height="100%" width="100%">
          <Defs>
            <SvgLinearGradient id="welcomeGrad" x1="20%" y1="0%" x2="80%" y2="100%">
              <Stop offset="0%" stopColor="#E0F2FE" stopOpacity="1" />
              <Stop offset="58%" stopColor="#F8FAFC" stopOpacity="1" />
              <Stop offset="75%" stopColor="#FFFFFF" stopOpacity="1" />
            </SvgLinearGradient>
          </Defs>
          <Rect x="0" y="0" width="100%" height="100%" fill="url(#welcomeGrad)" />
        </Svg>
      </RNView>

      {/* Main Content Area */}
      <RNView style={styles.centerSection}>
        {/* Creciendo Brand Image */}
        <RNView style={styles.imageWrapper}>
          <Image
            source={require('../../../assets/images/creciendo-launcher.png')}
            style={styles.logoImage}
            resizeMode="contain"
            accessibilityLabel="Creciendo"
          />
        </RNView>

        {/* Tagline */}
        <Text style={styles.tagline}>
          Todo el crecimiento de tus hijos, en un solo lugar
        </Text>

        {/* Feature Pills / Badges */}
        <RNView style={styles.featurePills}>
          <Text style={styles.pillText}>Vacunas</Text>
          <Text style={styles.pillDot}>·</Text>
          <Text style={styles.pillText}>Crecimiento</Text>
          <Text style={styles.pillDot}>·</Text>
          <Text style={styles.pillText}>Desarrollo</Text>
          <Text style={styles.pillDot}>·</Text>
          <Text style={styles.pillText}>Controles</Text>
        </RNView>
      </RNView>

      {/* Action Button Footer */}
      <RNView style={styles.footerSection}>
        <TouchableOpacity
          activeOpacity={0.88}
          onPress={onContinue}
          style={styles.startButton}
          accessibilityRole="button"
          testID="start-onboarding-button"
        >
          <Text style={styles.startButtonText}>Comenzar</Text>
        </TouchableOpacity>
      </RNView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    justifyContent: 'space-between',
  },
  centerSection: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
    paddingTop: 40,
    gap: 26,
  },
  imageWrapper: {
    width: Math.min(width * 0.58, 220),
    aspectRatio: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoImage: {
    width: '100%',
    height: '100%',
  },
  tagline: {
    textAlign: 'center',
    fontSize: 19,
    fontWeight: '500',
    color: '#075985', // var(--brand-800)
    lineHeight: 26,
    maxWidth: 240,
    letterSpacing: -0.2,
  },
  featurePills: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  pillText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#0284C7', // var(--brand-500)
    letterSpacing: 0.3,
  },
  pillDot: {
    fontSize: 12,
    fontWeight: '700',
    color: '#38BDF8',
  },
  footerSection: {
    paddingHorizontal: 24,
    paddingBottom: 34,
  },
  startButton: {
    height: 52,
    borderRadius: 14,
    backgroundColor: '#0284C7', // var(--primary)
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#0284C7',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.22,
    shadowRadius: 10,
    elevation: 4,
  },
  startButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 0.2,
  },
});
