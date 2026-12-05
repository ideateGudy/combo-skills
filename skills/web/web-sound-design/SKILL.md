---
name: web-sound-design
description: Translate plain-English sound descriptions into procedural Web Audio API or Tone.js synthesis patches (oscillators, ADSR envelopes, filters, noise, and LFO modulation). Use when designing custom synth voices, game SFX, or audio presets in the browser. Not for static MP3/WAV file playback.
platform: web
sections: [audio, sound-design, synth, sfx, presets]
tags: [web-audio, sound-design, synthesis, adsr, filter, sfx]
requires: []
---

# Web Sound Design (Procedural Synthesis)

Distilled from [`dannyjpwilliams/ui-sound-design-skill`](https://github.com/dannyjpwilliams/ui-sound-design-skill). Turn plain-English sound descriptions ("warm analog pad", "crisp wooden marimba", "sci-fi laser") into clean, deterministic Web Audio API synthesis patches.

## When to use
- Designing custom procedural sound effects, synth patches, or instrument presets in the browser
- Building a sound-design playground, preset editor, or game audio engine without external audio files
- Translating timbral descriptions (bright, woody, metallic, punchy, airy) into oscillator/filter/envelope parameters

## When NOT to use
- Playing back pre-recorded MP3/WAV samples without synthesis
- Full multi-track DAW sequencing — pair with `web-tonejs-audio`

## Steps
1. **Decompose the sound**: Break the target sound into 4 layers: **pitch/oscillator** (sine, triangle, sawtooth, square, or FM), **amplitude envelope** (ADSR), **timbre/filter** (lowpass/bandpass/highpass + resonance + filter envelope), and **transient/noise** (short filtered noise burst for attack).
2. **Use `AudioContext.currentTime` for all ramps**: Never assign `.value` directly during playback; use `setValueAtTime`, `linearRampToValueAtTime`, and `exponentialRampToValueAtTime` (keeping exponential targets `>= 0.0001`, never `0`).
3. **Avoid clicks and pops**: Always start gain at `0.0001` (or `0` with linear ramp) and ramp down before calling `osc.stop(endTime)`.
4. **Expose musical parameters**: Parameterize `frequency`, `duration`, `cutoff`, `resonance`, and `gain` so presets can be tweaked live from UI controls.
5. **Clean up one-shot nodes**: Disconnect and let one-shot oscillators/buffers garbage-collect after `onended`.

## Code / commands
```ts
export function playPluck(ctx: AudioContext, freq = 440, duration = 0.35) {
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const filter = ctx.createBiquadFilter();
  const gain = ctx.createGain();

  osc.type = "triangle";
  osc.frequency.setValueAtTime(freq, now);

  filter.type = "lowpass";
  filter.frequency.setValueAtTime(freq * 6, now);
  filter.frequency.exponentialRampToValueAtTime(Math.max(120, freq * 1.2), now + duration);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(0.35, now + 0.008);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  osc.connect(filter).connect(gain).connect(ctx.destination);
  osc.start(now);
  osc.stop(now + duration + 0.02);
}
```

## Pitfalls
- Calling `exponentialRampToValueAtTime(0, ...)` (throws `RangeError` in Web Audio API; use `0.0001`).
- Stopping an oscillator before its gain envelope reaches near-zero (causes an audible click).
- Creating a new `AudioContext` per sound (browsers limit active contexts; reuse one shared instance).

## Checklist
- [ ] Single shared `AudioContext` reused across sounds
- [ ] All gain/frequency changes scheduled with `currentTime` ramps
- [ ] Exponential ramps use `>= 0.0001` (never `0`)
- [ ] Oscillator stops only after gain ramps down to near-zero
- [ ] Parameters are exposed cleanly for UI/preset control
