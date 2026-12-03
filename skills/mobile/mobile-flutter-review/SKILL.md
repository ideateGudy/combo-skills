---
name: mobile-flutter-review
description: Production Dart and Flutter patterns for null safety, sealed/immutable state, widget composition, GoRouter guards, Dio networking, and testing. Use when building or reviewing Flutter features. Not for React Native.
platform: mobile
sections: [ui, navigation, state, testing, review]
tags: [flutter, dart, riverpod, bloc, gorouter]
requires: [mobile-flutter-dart]
---

# Flutter & Dart Patterns & Review

Ported from `affaan-m/ECC` (`dart-flutter-patterns` & `flutter-dart-code-review`). Idiomatic, safe Dart 3 / Flutter 3 architecture and review checks.

## When to use
- Writing or reviewing Flutter widgets, BLoC/Riverpod state, GoRouter guards, or Dio HTTP clients
- Auditing Dart code for null-safety gaps, `BuildContext` async bugs, or unnecessary widget rebuilds

## When NOT to use
- React Native / Expo projects (use `mobile-react-native-patterns`)

## Steps
1. **Enforce null safety & sealed state**: Avoid `!` (bang operator); prefer `?.`, `??`, and Dart 3 `sealed class` state unions (`Loading`, `Success`, `Failure`) to make impossible states unrepresentable.
2. **Keep widgets small & `const`-propagated**: Extract subtrees into `StatelessWidget`/`ConsumerWidget` classes rather than helper methods (`_buildHeader()`), and use `const` constructors to scope rebuilds.
3. **Guard `BuildContext` across `await`**: Always check `if (!context.mounted) return;` before using `context` after an asynchronous gap.
4. **Use reactive router guards**: Wire `GoRouter` `redirect` with `refreshListenable` so auth state changes redirect cleanly without manualimperative pushes.
5. **Test with fakes & `ProviderScope` overrides**: Prefer lightweight fakes over complex mocks; test widgets with `WidgetTester` and Cubits with `blocTest`.

## Code / commands
```dart
sealed class AsyncState<T> {
  const AsyncState();
}
final class Loading<T> extends AsyncState<T> { const Loading(); }
final class Success<T> extends AsyncState<T> { final T data; const Success(this.data); }
final class Failure<T> extends AsyncState<T> { final Object error; const Failure(this.error); }
```
```bash
dart analyze
flutter test
```

## Pitfalls
- Using `!` on nullable values or `dynamic` instead of typed models.
- Calling `Navigator.of(context)` or `ScaffoldMessenger.of(context)` after `await` without `context.mounted`.
- Heavy `build()` methods doing synchronous work or creating controllers inline instead of `initState`/`dispose`.

## Checklist
- [ ] Zero `!` force-unwraps on untrusted/nullable values
- [ ] `context.mounted` checked after every `await` before using `BuildContext`
- [ ] Subtrees extracted to widget classes with `const` where possible
- [ ] `dart analyze` and `flutter test` pass with 0 errors
