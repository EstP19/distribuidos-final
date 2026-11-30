# Native Capability Authoring Template

Use [`task.md`](task.md) with `work_unit_type: native-capability` and add:

- exact Expo SDK 57 package, installed version, config plugin, and supported-platform matrix;
- reason Expo/standard React Native capabilities are insufficient before adding a third-party native library;
- permission states: unavailable, undetermined, denied, limited, granted, blocked, and revoked where supported;
- pre-permission education, system prompt timing, settings redirect policy, and no-coercion behavior;
- app config changes and proof that direct edits to generated `ios/` or `android/` are unnecessary;
- development-client rebuild trigger and native runtime compatibility impact;
- privacy manifest, OS usage-description copy, minimized data access, retention, and cleanup;
- foreground/background, interruption, low-storage, cancellation, and process-death behavior;
- real-device versus simulator limitations;
- mocks for unit tests and development-build scenarios for iOS and Android.

Cloud build, signing, TestFlight, store submission, and Play Console actions require separate user authority and are not implied.
