---
name: web-tonejs-audio
description: Build interactive browser-based music apps, synthesizers, sequencers, and audio graphs using Tone.js. Covers AudioContext unlock on user gesture, Transport scheduling, polyphony, effects routing, and clean node disposal. Not for simple one-shot UI click sounds.
platform: web
sections: [audio, synth, sequencer, studio, player]
tags: [tonejs, web-audio, synth, sequencer, music, midi]
requires: []
---

# Web Tone.js Audio

Distilled from [`plyght/tonejs-skill`](https://github.com/plyght/tonejs-skill). Build reliable, glitch-free browser synthesizers, sequencers, and interactive music applications with Tone.js.

## When to use
- Building a browser DAW, step sequencer, drum machine, synthesizer, or generative music app
- Scheduling sample-accurate musical events with `Tone.Transport`, `Tone.Sequence`, or `Tone.Part`
- Routing instruments through effects chains (`Reverb`, `FeedbackDelay`, `Filter`, `Compressor`)

## When NOT to use
- Simple one-shot UI feedback sounds (clicks, toggles, toasts) — use `web-interface-sound`
- Server-side audio processing or FFmpeg transcoding

## Steps
1. **Unlock audio on user gesture**: Always call `await Tone.start()` inside a direct click/keydown handler before triggering any sound; track `started` state so it is only awaited once.
2. **Design the signal graph**: Create instruments (`PolySynth`, `MonoSynth`, `Sampler`) and route them through explicit effect buses (`chain(...)`) to `Tone.getDestination()` with a master `Limiter(-1)` at the end to prevent clipping.
3. **Schedule on `Tone.Transport`**: Use `Tone.Transport.bpm.value` and `Tone.Sequence` / `Tone.Loop` with musical time notation (`"8n"`, `"16n"`, `"4n"`) rather than `setInterval` or `setTimeout`.
4. **Sync UI to audio**: Schedule visual playhead updates via `Tone.Draw.schedule(() => ..., time)` inside Transport callbacks so UI stays frame-accurate without blocking the audio thread.
5. **Dispose on unmount**: Call `.dispose()` on every synth, effect, sequence, and transport event in React `useEffect` cleanup to prevent memory leaks and zombie oscillators.

## Code / commands
```ts
import * as Tone from "tone";

let synth: Tone.PolySynth | null = null;
let limiter: Tone.Limiter | null = null;

export async function initAudio() {
  if (Tone.getContext().state !== "running") {
    await Tone.start();
  }
  if (!synth) {
    limiter = new Tone.Limiter(-1).toDestination();
    synth = new Tone.PolySynth(Tone.Synth).connect(limiter);
  }
  return synth;
}

export function disposeAudio() {
  synth?.dispose();
  limiter?.dispose();
  synth = null;
  limiter = null;
}
```

## Pitfalls
- Calling `Tone.start()` on mount without a user gesture (browsers block autoplay `AudioContext`).
- Using `setInterval` for step sequencers instead of `Tone.Transport` (causes timing jitter).
- Forgetting to `.dispose()` Tone nodes on component unmount (leaks Web Audio nodes).
- Omitting a master `Tone.Limiter` when layering polyphonic voices (causes digital clipping).

## Checklist
- [ ] `await Tone.start()` is triggered by a user gesture
- [ ] All musical timing uses `Tone.Transport` / `Tone.Sequence` (no `setInterval`)
- [ ] Visual updates use `Tone.Draw.schedule`
- [ ] Master output is protected by `Tone.Limiter`
- [ ] All Tone nodes and sequences are `.dispose()`d on unmount
