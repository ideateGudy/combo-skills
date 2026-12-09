---
name: desktop-ui-patterns
description: Design native-feeling desktop application interfaces, information-dense layouts, keyboard workflows, menus, panels, and window states for Tauri or Electron.
platform: desktop
sections: [ui, navigation, app-shell, settings]
tags: [desktop, ui, patterns, accessibility]
requires: []
---

# Desktop UI Patterns

Use as the **desktop UI design** role for app shells and desktop-specific screens. Select a separate desktop shell skill and any focused testing skill when those tasks are in scope.

## Workflow
1. Confirm Tauri or Electron, target operating systems, minimum window size, and the project's UI framework.
2. Inspect existing menus, routes, components, and platform conventions before proposing new patterns.
3. Choose a layout that suits information density: navigation rail/sidebar, tabs, split view, inspector, or command palette only when the user's tasks benefit from it.
4. Design keyboard-first behavior: shortcuts, menu equivalents, focus order, visible focus, and discoverable commands. Include pointer and context-menu behavior where useful.
5. Handle window resizing, persistence, native menus, dialogs, and OS-specific differences without leaking privileged APIs into the renderer.
6. Reuse the project design tokens and verify at minimum and large window sizes. Avoid importing web-only patterns without explicit cross-platform approval.

## Checklist
- [ ] Shell and target operating systems are confirmed
- [ ] Layout fits the information and interaction needs
- [ ] Core actions work by keyboard and have visible focus
- [ ] Resizing and persisted window state are considered
- [ ] Native boundaries and renderer security are respected
- [ ] Minimum and large window sizes are reviewed
