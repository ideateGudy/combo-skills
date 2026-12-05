---
name: web-interface-sound
description: Design and implement subtle, procedural UI feedback sounds (clicks, toggles, success/error chimes) using the Web Audio API. Covers singleton AudioContext, user-mute/reduced-motion respect, ultra-short envelopes, and zero-asset bundling. Not for music apps or multi-track synthesis.
platform: web
sections: [ui, audio, feedback, micro-interactions, settings]
tags: [web-audio, ui-sound, micro-interactions, feedback, a11y]
requires: []
---

# Web Interface Sound

Distilled from [`raphaelsalaja/audio` (`interface-sound`)](https://github.com/raphaelsalaja/audio). Add tasteful, zero-asset procedural UI feedback sounds that reinforce state changes without annoying users.

## When to use
- Adding subtle tactile audio feedback to buttons, toggles, drag-and-drop, or form success/error states
- Building a sound-enabled UI toggle in app settings

## When NOT to use
- Building a synthesizer, sequencer, or music production app — use `web-tonejs-audio` or `web-sound-design`
- Auto-playing background audio on page load

## Steps
1. **Keep sounds ultra-short and quiet**: UI feedback should be `15ms–120ms` with low gain (`0.05–0.18`) so it feels tactile, never intrusive.
2. **Respect user preferences**: Provide a persisted mute toggle (e.g. `localStorage`) and check `prefers-reduced-motion` as a sensible default for disabling non-essential sensory feedback.
3. **Use a lazy singleton `AudioContext`**: Instantiate and `resume()` the context only on user interaction; fail silently if `AudioContext` is unavailable.
4. **Differentiate states clearly**:
   - **Click / Tick**: Short highpass/bandpass impulse or `15ms` sine/triangle blip.
   - **Toggle On / Off**: Subtle ascending vs. descending pitch pair.
   - **Success / Error**: Gentle major interval vs. muted low-frequency thud.

## Code / commands
```ts
let ctx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!ctx) {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    ctx = new AudioCtx();
  }
  if (ctx.state === "suspended") void ctx.resume();
  return ctx;
}

export function playUiTick(muted = false) {
  if (muted) return;
  const audio = getCtx();
  if (!audio) return;
  const now = audio.currentTime;
  const osc = audio.createOscillator();
  const gain = audio.createGain();
  osc.type = "sine";
  osc.frequency.setValueAtTime(680, now);
  osc.frequency.exponentialRampToValueAtTime(320, now + 0.025);
  gain.gain.setValueAtTime(0.08, now);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.03);
  osc.connect(gain).connect(audio.destination);
  osc.start(now);
  osc.stop(now + 0.035);
}
```

## Pitfalls
- Playing sounds louder than `0.2` gain or longer than `150ms` for routine clicks (causes listener fatigue).
- Ignoring user mute state or crashing in SSR/test environments where `window.AudioContext` is undefined.

## Checklist
- [ ] Lazy singleton `AudioContext` with SSR/missing-API guard
- [ ] Gain kept subtle (`<= 0.18`) and duration short (`<= 120ms`)
- [ ] User mute preference persisted and respected
- [ ] No autoplay audio before user interaction
