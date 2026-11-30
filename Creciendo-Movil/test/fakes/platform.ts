import { Platform } from 'react-native';

export function setTestPlatform(targetPlatform: 'ios' | 'android'): () => void {
  const originalPlatform = Platform.OS;
  Object.defineProperty(Platform, 'OS', {
    get: () => targetPlatform,
    configurable: true,
  });

  return () => {
    Object.defineProperty(Platform, 'OS', {
      get: () => originalPlatform,
      configurable: true,
    });
  };
}
