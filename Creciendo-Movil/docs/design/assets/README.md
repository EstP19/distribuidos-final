# Creciendo Asset Provenance & Licensing Registry

This document records licensing rules, provenance tracking standards, and child privacy boundaries for all visual and audio assets in Creciendo Mobile.

## Provenance Requirements

Every committed asset (illustration, icon set, font, audio clip) must record:
1. **Source & Creator**: Original URL, item ID, and creator name.
2. **License Type**: Exact license name (e.g. Envato Commercial, SIL Open Font License, MIT).
3. **Record ID**: Opaque reference to off-repository licensing receipt or receipt token.
4. **Transformations & Derivative**: Original checksum, derivative checksum, and edit log.
5. **Attribution Requirements**: Explicit note if attribution is required or waived.
6. **Child Privacy & Safety**: Visual representations of children must avoid diagnostic, stigmatizing, or frightening imagery and never depict real user data or child IDs in filenames.

## Asset Verification Contract

All assets imported by application screens must be declared in `src/assets/registry.ts`. Unregistered assets trigger build/test failure.
