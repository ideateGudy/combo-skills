# MEDIA_PROMPTS.md

Copy-paste-ready prompts matched to the locked `DESIGN.md` palette, lighting, and surface background (`--color-bg`).
Drop finished files into the exact paths listed below so the build wires them automatically.

---

## 1. Isometric 3D Cutaway / Studio Miniature (for Interactive Configurator)
- **Tools:** Nano Banana, Meshy, Tripo3D, Spline, Blender
- **Drop-in path:** `public/models/<subject>.glb` (3D) or `public/configurator-<subject>.png` (render)
- **Prompt:**
  > Clean isometric 3D architectural cutaway model of `<SUBJECT>` on a solid flat `<BG_HEX>` background, soft natural daylight, subtle ambient occlusion shadow beneath the base, crisp matte materials (`<MATERIALS>`), minimal editorial studio render style, centered composition with generous padding.
- **Negative constraints:** no text, no labels, no watermarks, no cluttered background props, no harsh neon lighting.

## 2. Hero Media (Desktop `16:9` + Mobile `9:16`)
- **Tools:** Veo, Kling, Runway, Omni, Nano Banana, Midjourney
- **Drop-in paths:**
  - Desktop raw video: `reference/hero-<subject>-raw.mp4` -> `public/hero-<subject>.mp4`
  - Desktop poster: `public/hero-<subject>-poster.jpg`
  - Mobile variant: `public/hero-<subject>-mobile.mp4`
- **Start frame prompt:**
  > Architectural editorial photograph of `<SUBJECT>`, natural golden-hour daylight, calm composition with clean sky/negative space at top for headline legibility, matching palette `<PALETTE>`.
- **End frame / motion prompt:**
  > Slow, steady cinematic push-in camera move, subtle ambient leaf/water/light motion, no abrupt cuts, crisp focus, seamless framing.
- **Negative constraints:** no text overlays, no watermarks, no distorted geometry, no off-brand colors.

## 3. Tilted Polaroid / Finished Project Cards
- **Tools:** Nano Banana, Midjourney (or real client photography)
- **Drop-in path:** `public/projects/<slug>.jpg` (`aspect-ratio: 4/3`)
- **Prompt:**
  > Real-world editorial photograph of finished `<SUBJECT>`, natural daylight, warm authentic textures, clean framing with room for rounded card crop, matching palette `<PALETTE>`.
- **Negative constraints:** no watermarks, no stock-photo people posing awkwardly, no extreme HDR.

## 4. FFmpeg Note (Optional Scroll-Scrubbed Video Conversion)
```bash
ffmpeg -i reference/hero-<subject>-raw.mp4 -g 1 -keyint_min 1 -crf 22 -pix_fmt yuv420p -movflags +faststart public/hero-<subject>.mp4
```
