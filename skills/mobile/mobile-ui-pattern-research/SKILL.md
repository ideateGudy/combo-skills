---
name: mobile-ui-pattern-research
description: Find and assess native mobile UI kits, component libraries, and platform patterns for the project's chosen React Native, Flutter, or Android stack.
platform: mobile
sections: [ui, navigation, forms, settings]
tags: [mobile, ui, components, research]
requires: []
---

# Mobile UI Pattern Research

Use as the **mobile UI library/pattern research** role when a section needs native controls, navigation patterns, or starter components.

## Workflow
1. Identify the exact mobile stack and versions from the project. Keep React Native, Flutter, and native Android recommendations separate.
2. Search existing project dependencies and UI conventions first, then search current official documentation and maintained component libraries.
3. Compare a short list by platform fit, accessibility, maintenance, license, theming/token support, offline behavior, and native interaction quality. Verify package names and APIs in source docs before recommending.
4. Prefer platform-native patterns and the smallest compatible addition. Report when no library is needed.
5. Adapt selected examples to the project theme, safe areas, touch targets, dynamic type, keyboard behavior, and accessibility semantics. Do not copy branding or unlicensed assets.

## Checklist
- [ ] Chosen stack and versions are verified
- [ ] Recommendations are platform-compatible and maintained
- [ ] License and accessibility fit are checked
- [ ] Existing project conventions and theme are preserved
- [ ] Safe areas, touch targets, font scaling, and keyboard behavior are addressed
