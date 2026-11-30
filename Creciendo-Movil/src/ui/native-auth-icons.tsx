import { Image, StyleSheet, View as RNView } from 'react-native';
import { Feather, Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { Text } from './text';

export const MailIcon: React.FC<{ color?: string; size?: number }> = ({ color = '#64748B', size = 20 }) => (
  <RNView style={styles.center}>
    <Feather name="mail" size={size} color={color} />
  </RNView>
);

export const LockIcon: React.FC<{ color?: string; size?: number }> = ({ color = '#64748B', size = 20 }) => (
  <RNView style={styles.center}>
    <Feather name="lock" size={size} color={color} />
  </RNView>
);

export const UserIcon: React.FC<{ color?: string; size?: number }> = ({ color = '#64748B', size = 20 }) => (
  <RNView style={styles.center}>
    <Feather name="user" size={size} color={color} />
  </RNView>
);

export const EyeIcon: React.FC<{ visible?: boolean; color?: string; size?: number }> = ({
  visible = false,
  color = '#64748B',
  size = 20,
}) => (
  <RNView style={styles.center}>
    <Feather name={visible ? 'eye' : 'eye-off'} size={size} color={color} />
  </RNView>
);

export const BackArrowIcon: React.FC<{ color?: string; size?: number }> = ({ color = '#0F172A', size = 22 }) => (
  <RNView style={styles.center}>
    <Ionicons name="arrow-back" size={size} color={color} />
  </RNView>
);

export const ArrowRightIcon: React.FC<{ color?: string; size?: number }> = ({ color = '#FFFFFF', size = 20 }) => (
  <RNView style={styles.center}>
    <Feather name="arrow-right" size={size} color={color} style={{ marginLeft: 6 }} />
  </RNView>
);

export const WavingHandBadge: React.FC = () => (
  <RNView style={styles.wavingBadge} testID="waving-hand-badge">
    <MaterialCommunityIcons name="hand-wave-outline" size={32} color="#0284C7" />
  </RNView>
);

import Svg, { Path } from 'react-native-svg';

export const GoogleGIcon: React.FC<{ size?: number }> = ({ size = 19 }) => (
  <Svg viewBox="0 0 24 24" width={size} height={size}>
    <Path fill="#4285F4" d="M21.6 12.2c0-.7-.06-1.35-.18-2H12v3.9h5.4a4.6 4.6 0 0 1-2 3v2.5h3.2c1.9-1.75 3-4.32 3-7.4z" />
    <Path fill="#34A853" d="M12 22c2.7 0 4.97-.9 6.62-2.4l-3.2-2.5c-.9.6-2.05.95-3.42.95-2.62 0-4.85-1.77-5.64-4.15H3.05v2.6A10 10 0 0 0 12 22z" />
    <Path fill="#FBBC05" d="M6.36 13.9a6 6 0 0 1 0-3.8V7.5H3.05a10 10 0 0 0 0 9z" />
    <Path fill="#EA4335" d="M12 5.95c1.47 0 2.8.5 3.84 1.5l2.85-2.85C16.96 2.99 14.7 2 12 2a10 10 0 0 0-8.95 5.5l3.31 2.6C7.15 7.72 9.38 5.95 12 5.95z" />
  </Svg>
);

export const AppleLogoIcon: React.FC<{ size?: number; color?: string }> = ({ size = 19, color = '#0F172A' }) => (
  <Svg viewBox="0 0 24 24" width={size} height={size} fill={color}>
    <Path d="M16.1 12.6c0-2.4 2-3.6 2.1-3.6-1.1-1.7-2.9-1.9-3.5-1.9-1.5-.2-2.9.9-3.6.9s-1.9-.8-3.1-.8c-1.6 0-3.1.9-3.9 2.4-1.7 2.9-.4 7.2 1.2 9.6.8 1.2 1.7 2.5 3 2.4 1.2 0 1.6-.8 3.1-.8s1.9.8 3.1.7c1.3 0 2.1-1.2 2.9-2.3.9-1.3 1.3-2.6 1.3-2.7-.1 0-2.6-1-2.6-3.9zM13.9 5.3c.7-.8 1.1-1.9 1-3.1-1 0-2.2.7-2.9 1.5-.6.7-1.2 1.9-1 3 1.1.1 2.2-.6 2.9-1.4z" />
  </Svg>
);

export const CreciendoPlantLogo: React.FC<{ size?: number }> = ({ size = 120 }) => (
  <RNView style={[styles.plantLogoBadge, { width: size, height: size }]} testID="creciendo-plant-logo">
    <Image
      source={require('../../assets/images/creciendo-launcher.png')}
      style={{ width: size, height: size }}
      resizeMode="contain"
      accessibilityLabel="Logo Creciendo"
    />
  </RNView>
);

const styles = StyleSheet.create({
  center: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  wavingBadge: {
    width: 64,
    height: 64,
    borderRadius: 18,
    backgroundColor: '#E0F2FE',
    justifyContent: 'center',
    alignItems: 'center',
    alignSelf: 'center',
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#BAE6FD',
  },
  plantLogoBadge: {
    justifyContent: 'center',
    alignItems: 'center',
    alignSelf: 'center',
    backgroundColor: 'transparent',
  },
});
