---
name: web-motionsites-builder
description: Design cinematic marketing websites, landing pages, and hero sections from a strong visual reference, then adapt the structure and media to the project. Use for reference-led web design, not generic app UI.
platform: web
sections: [ui, hero, landing, marketing, portfolio]
tags: [web-design, landing-pages, cinematic, visual-reference, media]
roles: [designer]
requires: [shared-design-tokens]
---

# MotionSites Web Builder

Adapted from [MotionSites Web Builder](https://github.com/Motionsites-AI/claude-skill), copyright MotionSites. The upstream skill instructions are MIT-licensed; see the [upstream license](https://github.com/Motionsites-AI/claude-skill/blob/main/LICENSE). This catalog does not include its `examples/` prompts or `media/` collection: those materials are © MotionSites and may not be redistributed as a prompt or media collection.

## Role
Use this skill as the **designer** in a web UI design section. It shapes the visual direction and page structure. Select a separate animator and a separate UI-library research skill to satisfy the web UI allocation rule; do not count this skill for either role.

## Workflow
1. Read the project's design brief, stack, existing components, audience, and requested scope. Work in the project's existing stack. Ask only for missing information that would change the result; otherwise state reasonable choices briefly and continue.
2. Choose one strong, publicly accessible reference design that fits the brief. Prefer a MotionSites sample design when available. Use the upstream repository's free examples or public MotionSites pages as references; use its MCP only if already connected. If no suitable sample is accessible, use the reference research gathered by `web-ui-library-research`.
3. Tell the user which reference informed the direction and why. Translate its structure and signature visual idea into the project's own hierarchy, copy, visual tokens, and media. Never reuse the reference's brand copy, identity, or proprietary assets.
4. Keep the requested scope tight: default to a hero when the request is for a landing page but does not specify page depth; build a full page when asked. For prompt-only requests, produce a clear, builder-specific implementation prompt rather than code.
5. Source media from user-owned assets, authorized generated assets, or assets with suitable reuse rights. Do not hotlink media or invent asset URLs. Do not copy upstream sample prompts or media into this catalog or redistribute them as a collection. Record attribution and license terms for selected assets.
6. Implement the design using project tokens and semantic, responsive markup. Preserve keyboard access, visible focus, contrast, reduced-motion behavior, and meaningful text alternatives. Keep animation implementation with the separately selected animator skill.
7. Capture and inspect desktop and mobile screenshots when the project has a browser preview workflow. Fix blocking issues and the two weakest visual issues, then inspect again. If screenshots are unavailable, say what could not be visually checked.
8. In the completion summary, identify the MotionSites reference and link its source when one was used. Keep attribution in the summary, not product code, prompts, or page copy.

## Checklist
- [ ] Chosen design reference fits the brief and its source is identified
- [ ] New copy, brand identity, and project tokens replace the reference's originals
- [ ] Media rights and local asset handling are clear
- [ ] Scope matches the request and stays within the existing stack
- [ ] Responsive, semantic, keyboard, and reduced-motion behavior are addressed
- [ ] Screenshots were inspected or the visual verification limit is reported
- [ ] A separate animator and UI-library skill fill their required roles for web UI design
