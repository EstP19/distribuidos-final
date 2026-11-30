# Route-Backed Screen Authoring Template

Use the complete contract in [`task.md`](task.md) with `work_unit_type: screen` and add these mandatory screen details to the executable leaf:

- exact Expo Router route file and exact screen-module file; the route remains a thin parameter adapter;
- route name, typed parameters, protected/public status, entry points, back/dismiss behavior, and deep-link treatment;
- screen props and the module hooks or use cases it consumes;
- content hierarchy and approved copy source;
- loading, initial empty, populated, refreshing, stale, validation, recoverable error, fatal error, unauthorized, and offline states that apply;
- action inventory with disabled, pending, success, double-tap, cancellation, and destructive-confirmation behavior;
- keyboard avoidance, focus restoration, safe-area, scroll, refresh, and background/foreground behavior;
- iOS-native and Android-native differences without changing product meaning;
- BNA UI source adopted into `src/ui` or feature-private components, plus any justified `@expo/ui` control;
- Dynamic Type, VoiceOver, TalkBack, rotor/traversal order, live-region announcements, contrast, reduced motion, and 44 by 44 point targets;
- screenshot or visual-reference artifact when design approval is required;
- component/integration tests that assert behavior and accessibility rather than snapshots alone;
- development-build verification on both platforms.

Do not place transport, clinical calculation, Supabase access, payment verification, or a reusable state machine inside a screen.
