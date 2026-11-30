import { Platform, ViewStyle } from 'react-native';

/**
 * Genera sombras compatibles con Native (iOS/Android) y Web (boxShadow),
 * evitando el aviso de consola: "shadow*" style props are deprecated. Use "boxShadow".
 */
export function createGlassShadow(
  elevation = 2,
  blur = 8,
  opacity = 0.04
): ViewStyle {
  if (Platform.OS === 'web') {
    return {
      boxShadow: `0 2px ${blur}px rgba(0, 0, 0, ${opacity})`,
    } as any;
  }
  return {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: opacity,
    shadowRadius: blur,
    elevation,
  };
}
