# Creciendo Native Typography & Font Licensing Specification

This document specifies typography tokens, native system font mappings, Dynamic Type support, and font embedding rights for Creciendo Mobile on iOS and Android.

## Typography Roles & Tokens

| Role | Font Weight | Default Size | Line Height | Platform Native Font |
|---|---|---|---|---|
| `titleLarge` | `700` (Bold) | 28pt | 34pt | System (SF Pro / Roboto) |
| `titleMedium` | `600` (SemiBold) | 20pt | 26pt | System (SF Pro / Roboto) |
| `bodyLarge` | `400` (Regular) | 16pt | 22pt | System (SF Pro / Roboto) |
| `bodyMedium` | `400` (Regular) | 14pt | 20pt | System (SF Pro / Roboto) |
| `caption` | `500` (Medium) | 12pt | 16pt | System (SF Pro / Roboto) |
| `button` | `600` (SemiBold) | 16pt | 22pt | System (SF Pro / Roboto) |

## Platform Native Fonts & Dynamic Type

- **iOS**: Uses Apple SF Pro system fonts via React Native default styling. Supports iOS Dynamic Type scaling seamlessly.
- **Android**: Uses Google Roboto system fonts via React Native default styling. Supports Android system font scaling seamlessly.
- **Embedding Rights**: System fonts require zero external font file bundling, eliminating binary bloat and font licensing overhead.
