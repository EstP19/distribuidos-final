# Development Builds & Local Dev Client Guide

This document describes how to build and run development clients for Creciendo Mobile under Expo SDK 57.

## Local Build Commands

- **Android Development Build**:
  ```powershell
  npx expo run:android
  ```
- **iOS Development Build** (macOS required):
  ```bash
  npx expo run:ios
  ```

## Development Client Bundler Command

To start the Metro bundler for installed development builds:

```powershell
npm run start:dev-client
```

## Native Rebuild Triggers

A native rebuild is required whenever:
1. Native dependencies (`package.json`) change or new Expo native modules are added.
2. App identity or native configuration in `app.json` (such as `ios.bundleIdentifier`, `android.package`, plugins, or schemes) changes.
3. Native code or config plugin implementations change.
