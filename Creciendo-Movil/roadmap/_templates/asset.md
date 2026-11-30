# Design Asset Authoring Template

Use the complete contract in [`task.md`](task.md) for any independently sourced image, illustration set, icon set, font, audio, video, animation, or design template, and add:

- asset purpose, exact screens/components, and why an existing Expo/BNA/system asset is insufficient;
- source provider, canonical item URL, author, item/asset ID, download date, and original filename;
- license name/version and the exact allowed commercial mobile-app use;
- Envato project-specific registration evidence ID, or the free-license/attribution evidence path;
- confirmation that preview/demo media and embedded third-party files were reviewed separately;
- original SHA-256 and committed derivative SHA-256;
- transformations, crops, compression, color changes, metadata stripping, and export settings;
- iOS/Android dimensions, density variants, color space, transparency, dark-mode behavior, and maximum byte budget;
- font embedding/redistribution rights and declared weights when the asset is a font;
- attribution text and placement, or explicit evidence that attribution is not required;
- accessibility alternative, decorative status, reduced-motion/static fallback, and non-color meaning;
- child/family representation review, cultural review for Colombia and the United States, and prohibition on real user data;
- asset metadata and filename privacy scan;
- legal rejection conditions and a replace-without-layout-breakage strategy;
- `expo-asset`, `expo-font`, `expo-image`, or other exact Expo 57 integration path;
- tests for missing/corrupt assets and development-build verification on iOS and Android.

Do not commit an asset whose license proof, commercial scope, source author, or redistribution boundary is unknown. Do not place private receipts, account details, or license certificates in the public repository; reference an opaque evidence ID stored in the approved private location.
