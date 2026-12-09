# Platform: MOBILE

**Default stack**: React Native with Expo (SDK latest), Expo Router, TypeScript strict, EAS for builds — OR **Flutter 3 + Dart 3** (Riverpod/BLoC, GoRouter, sound null safety). Native Android with Kotlin/Jetpack Compose is also supported when the project is Android-only. Pick one stack and record it in `docs/decisions.md`.
Use bare React Native only if a required native module is unavailable in Expo.

**Folders**
```
app/                 Expo Router routes
src/components/      UI + sections
src/theme/tokens.ts  design tokens
src/lib/             api, storage, helpers
assets/              fonts, images, video
```

**Allowed skills**: `mobile-*`, `shared-*`.
For native UI work, select the matching stack skill (`mobile-react-native-patterns`, `mobile-flutter-dart`, or `mobile-android-compose`). Add `mobile-ui-pattern-research` when comparing native component libraries or established platform patterns.
**Forbidden**: DOM libraries (GSAP, Lenis, ScrollTrigger), CSS-only techniques, `window`/`document` APIs, web-only packages.
**Targets**: 60fps, cold start < 2s on mid-range devices, touch targets >= 44pt/48dp, tested on iOS + Android.
