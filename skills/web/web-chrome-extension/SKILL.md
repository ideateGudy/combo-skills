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
4. **Isolate content scripts & messaging**: Validate all messages in `chrome.runtime.onMessage` (check `sender.id === chrome.runtime.id` and parse payloads with `zod`). Return `true` when responding asynchronously.
5. **Respect MV3 CSP**: No remote-hosted code, no `eval()`, no inline `<script>` in `popup.html`/`options.html`. Bundle all JS/CSS locally (e.g., Vite + `@crxjs/vite-plugin` or WXT).
6. **Verify unpacked**: Load `dist/` in `chrome://extensions` (Developer mode), test service worker wake/sleep, popup, and content-script injection with zero console/extension errors.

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
- [ ] State persisted in `chrome.storage` (no in-memory globals or `localStorage` in SW)
- [ ] `chrome.runtime.onMessage` validates `sender` and payload; async handlers `return true`
- [ ] Zero remote code / `eval` / inline scripts; unpacked `dist/` tested in `chrome://extensions`
