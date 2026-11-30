# Mobile Application Identity Record

This document defines the canonical application identity for Creciendo Mobile across iOS and Android platform target environments.

## Identifiers Table

| Attribute | Value | Verification Rule |
|---|---|---|
| Display Name | `Creciendo` | `app.json -> expo.name` |
| Application Slug | `creciendo` | `app.json -> expo.slug` |
| Deep-Link Scheme | `creciendo` | `app.json -> expo.scheme` |
| iOS Bundle Identifier | `com.creciendo.app` | Reverse-domain string `^[a-z0-9-]+(\.[a-z0-9-]+)+$` |
| Android Package Name | `com.creciendo.app` | Reverse-domain Java package `^[a-z][a-z0-9_]*(\.[a-z][a-z0-9_]*)+$` |

## Stability Rules

1. **Immutable Identifiers**: The iOS bundle identifier (`com.creciendo.app`) and Android package name (`com.creciendo.app`) are permanent application identity boundaries.
2. **Deep Linking**: `creciendo://` is the canonical custom scheme for native deep links, auth callbacks, and external integrations.
3. **No Credential Mutations**: This application identity record excludes signing certificates, provisioning profiles, EAS project IDs, and production credentials.
