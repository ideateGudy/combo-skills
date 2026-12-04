---
name: web-chrome-extension
description: Build Chrome Extensions with Manifest V3 (service workers, chrome.storage, content scripts, runtime messaging, least-privilege permissions, and Vite/CRXJS or WXT bundling). Use when building browser extensions. Not for standard web apps.
platform: web
sections: [setup, extension, background, content-script, popup]
tags: [chrome-extension, manifest-v3, browser-extension, service-worker]
requires: [shared-typescript]
---

# Chrome Extension (Manifest V3)

Build secure, review-ready Chrome Extensions using Manifest V3.

## When to use
- Creating or refactoring a Chrome/Chromium browser extension (popup, side panel, options page, content script, or background service worker)

## When NOT to use
- Standard web apps or PWAs that don't use `chrome.*` extension APIs

## Steps
1. **Use Manifest V3 (`manifest_version: 3`)**: Configure `background.service_worker` (ESM `"type": "module"`), never persistent background pages.
2. **Request least-privilege permissions**: Use `activeTab` and `scripting` instead of broad `<all_urls>` host permissions wherever possible; keep `host_permissions` minimal.
3. **Persist state in `chrome.storage`**: Service workers are ephemeral and terminate when idle—never store state in module-level globals or `localStorage`. Use `chrome.storage.local` / `chrome.storage.sync` / `chrome.storage.session`.
4. **Isolate content scripts with Shadow DOM & typed messaging**: Mount injected UI inside a Shadow DOM (`attachShadow({ mode: "open" })`) so host-page CSS cannot break your extension UI. Validate all `chrome.runtime.onMessage` payloads (`sender.id === chrome.runtime.id` + `zod`) and `return true` for async `sendResponse`.
5. **Handle AI & external APIs safely**: Use Chrome's Built-in AI APIs (Prompt/Summarizer/Language Detector) for on-device tasks where supported, or route cloud LLM/API calls through the background service worker (or your own backend proxy)—never expose API keys in content scripts or popup bundles.
6. **Bundle with WXT (recommended) & respect MV3 CSP**: Prefer **WXT** (`npx wxt@latest init`) for file-based `entrypoints/` (`background.ts`, `content.ts`, `popup/`), auto-generated `manifest.json`, and extension HMR (or Vite + `@crxjs/vite-plugin`). No remote-hosted code, no `eval()`, no inline `<script>`. Optionally pair with `npx modern-web-guidance@latest install`.
7. **Verify unpacked**: Load `dist/` in `chrome://extensions` (Developer mode), test service worker wake/sleep, popup, Shadow DOM isolation, and content-script injection with zero console/extension errors.

## Code / commands
```json
{
  "manifest_version": 3,
  "name": "My Extension",
  "version": "0.1.0",
  "permissions": ["storage", "activeTab"],
  "action": { "default_popup": "popup.html" },
  "background": { "service_worker": "background.js", "type": "module" }
}
```

## Pitfalls
- Relying on in-memory globals in `background.js` (lost when Chrome suspends the service worker).
- Requesting `<all_urls>` or `tabs` when `activeTab` suffices (triggers Chrome Web Store review delays).
- Forgetting `return true;` in `chrome.runtime.onMessage` when calling `sendResponse` asynchronously.

## Checklist
- [ ] `manifest_version: 3` with ESM service worker and minimal permissions
- [ ] State persisted in type-safe `chrome.storage` (no in-memory globals or `localStorage` in SW)
- [ ] Content-script UI isolated with Shadow DOM; `onMessage` validates `sender` and payload
- [ ] AI/API keys kept out of content scripts & popup bundles; zero remote code / `eval`
- [ ] Unpacked `dist/` tested in `chrome://extensions` with 0 errors
