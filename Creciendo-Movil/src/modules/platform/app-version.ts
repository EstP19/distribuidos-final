import Constants from 'expo-constants';
import { requireOptionalNativeModule } from 'expo';

// Optional native module: never substitute app.json's stale versionCode or an Expo Go build.
export function appVersionLabel(): string {
  const app = requireOptionalNativeModule<{ applicationId?: string; nativeApplicationVersion?: string; nativeBuildVersion?: string }>('ExpoApplication');
  if (app?.applicationId === 'com.creciendo.app' && app.nativeApplicationVersion) {
    return `Creciendo ${app.nativeApplicationVersion}${app.nativeBuildVersion ? ` (build ${app.nativeBuildVersion})` : ''}`;
  }
  return `Creciendo${Constants.expoConfig?.version ? ` ${Constants.expoConfig.version}` : ''}`;
}
