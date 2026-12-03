---
name: mobile-react-native-patterns
description: React Native and Expo patterns for Expo Router, state separation, TanStack Query + Zod, performant lists, and secure storage. Use when building or reviewing RN/Expo screens. Not for web DOM or Flutter.
platform: mobile
sections: [ui, navigation, state, offline-sync]
tags: [react-native, expo, expo-router, mobile]
requires: [mobile-expo-scaffold]
---

# React Native & Expo Patterns

Ported from `affaan-m/ECC` (`react-native-patterns`). Clean Expo Router architecture, state separation, and native-safe performance.

## When to use
- Building or reviewing Expo Router (`app/`) screens, tabs, or dynamic routes
- Wiring server state (TanStack Query + Zod), list virtualization, or secure token storage

## When NOT to use
- Web browser DOM apps (no `<div>`, URL bar, or `localStorage`)
- Flutter / Dart projects (use `mobile-flutter-review`)

## Steps
1. **Keep `app/` routes thin**: Read and validate route/deep-link params with `zod` in `app/`, then delegate rendering to feature components in `features/` or `components/`.
2. **Separate state by ownership**: Server cache -> TanStack Query; cross-screen client state -> Zustand/Jotai; route params -> Expo Router; local UI/form state -> `useState`/React Hook Form.
3. **Virtualize long lists**: Use `FlashList` or `FlatList` with stable `keyExtractor`, memoized `renderItem`, and `getItemLayout` where item heights are fixed. Never render `.map()` inside `ScrollView` for unbounded lists.
4. **Store secrets securely**: Use `expo-secure-store` (Keychain/Keystore) for auth tokens—never `AsyncStorage`.
5. **Respect safe areas & keyboard**: Wrap screens with `SafeAreaView` / `useSafeAreaInsets` and `KeyboardAvoidingView` on forms.

## Code / commands
```tsx
// app/user/[id].tsx — validate untrusted deep-link/route params
import { useLocalSearchParams } from 'expo-router';
import { z } from 'zod';

const ParamsSchema = z.object({ id: z.string().uuid() });

export default function UserScreen() {
  const parsed = ParamsSchema.safeParse(useLocalSearchParams());
  if (!parsed.success) return <InvalidRouteFallback />;
  return <UserProfile userId={parsed.data.id} />;
}
```

## Pitfalls
- Using web patterns (`<div>`, `window`, `localStorage`, CSS `hover:`/`vh`) in React Native.
- Storing JWTs or refresh tokens in plain `AsyncStorage`.
- Unmemoized inline `renderItem` / `style={{}}` objects causing dropped frames in long lists.

## Checklist
- [ ] Route/deep-link params validated with `zod` before use
- [ ] Tokens/secrets stored in `expo-secure-store`, not `AsyncStorage`
- [ ] Long lists virtualized (`FlashList`/`FlatList`) with stable keys
- [ ] Safe areas and keyboard avoidance verified on iOS and Android
