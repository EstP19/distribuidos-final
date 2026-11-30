# Expo 57 Mobile Baseline & Toolchain Record

This document records the authoritative dependency, runtime, and documentation baseline for Creciendo Mobile under Expo SDK 57.

## Runtime & Toolchain Environment

| Tool / Runtime | Installed Version | Target SDK Baseline |
|---|---|---|
| Node.js | `v24.16.0` | Node 20+ LTS / 22 LTS / 24 |
| npm | `11.13.0` | npm 10+ |
| Expo SDK | `~57.0.13` | Expo SDK 57.0.0 |
| React | `19.2.3` | React 19 |
| React Native | `0.86.2` | React Native 0.86 (New Architecture) |
| Expo Router | `~57.0.13` | Expo Router v57 |
| @expo/ui | `~57.0.11` | @expo/ui SDK 57 |

## Target Platform Scope

- **Platforms**: iOS and Android native application ONLY.
- **Architecture**: React Native New Architecture enabled.
- **Acceptance Environment**: Development builds (`expo-dev-client`) on mobile targets (iOS simulator / Android emulator / physical dev devices).
- **Prohibited Surfaces**: Web export, React DOM, `react-native-web`, browser screenshots, or DOM fallbacks.

## Official Versioned Documentation References

- **Expo SDK 57 Documentation**: <https://docs.expo.dev/versions/v57.0.0/>
- **Expo Router SDK 57**: <https://docs.expo.dev/router/introduction/>
- **React Native New Architecture**: <https://docs.expo.dev/guides/new-architecture/>
- **@expo/ui Native Controls**: <https://docs.expo.dev/versions/v57.0.0/sdk/ui/>
- **Expo Dev Client**: <https://docs.expo.dev/develop/development-builds/introduction/>

## Initial Package Dependency Table

```json
{
  "dependencies": {
    "@expo/ui": "~57.0.11",
    "expo": "~57.0.13",
    "expo-constants": "~57.0.7",
    "expo-device": "~57.0.1",
    "expo-font": "~57.0.1",
    "expo-glass-effect": "~57.0.1",
    "expo-image": "~57.0.3",
    "expo-linking": "~57.0.6",
    "expo-router": "~57.0.13",
    "expo-splash-screen": "~57.0.6",
    "expo-status-bar": "~57.0.1",
    "expo-symbols": "~57.0.2",
    "expo-system-ui": "~57.0.2",
    "expo-web-browser": "~57.0.2",
    "react": "19.2.3",
    "react-native": "0.86.2",
    "react-native-gesture-handler": "~2.32.0",
    "react-native-reanimated": "4.5.1",
    "react-native-safe-area-context": "~5.7.0",
    "react-native-screens": "~4.26.0"
  }
}
```

## Verification Protocols

- Dependencies compatibility check: `npx expo install --check`
- Environment diagnostic check: `npx expo-doctor`
- Typechecking: `npx tsc --noEmit`
- Code linting: `npx expo lint`
