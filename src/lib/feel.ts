"use client";

/** Sound and touch. There are no audio files: each noise is made here, and a
 *  color's own lightness and strength decide the note it drips. */

import { hexLch } from "./color";
import { useStore } from "./store";

let ctx: AudioContext | null = null;
let out: GainNode | null = null;
let hiss: AudioBuffer | null = null;

function desk() {
  const { sound, volume } = useStore.getState().settings;
  if (!sound || typeof AudioContext === "undefined" || !navigator.userActivation?.hasBeenActive) return null;
  if (!ctx) {
    ctx = new AudioContext();
    out = ctx.createGain();
    out.connect(ctx.destination);
    hiss = ctx.createBuffer(1, ctx.sampleRate * 0.5, ctx.sampleRate);
    const d = hiss.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  if (ctx.state === "suspended") void ctx.resume();
  out!.gain.value = volume * 0.5;
  return { ctx, out: out! };
}

function tone(from: number, to: number, len: number, loud: number, wait = 0, type: OscillatorType = "sine") {
  const d = desk();
  // A grey has no shimmer, and a ramp cannot aim at zero.
  if (!d || loud < 0.001) return;
  const t = d.ctx.currentTime + wait;
  const o = d.ctx.createOscillator();
  const g = d.ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(from, t);
  o.frequency.exponentialRampToValueAtTime(to, t + len * 0.6);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(loud, t + 0.006);
  g.gain.exponentialRampToValueAtTime(0.0001, t + len);
  o.connect(g).connect(d.out);
  o.start(t);
  o.stop(t + len + 0.02);
}

function brush(pitch: number, len: number, loud: number, wait = 0) {
  const d = desk();
  if (!d || !hiss) return;
  const t = d.ctx.currentTime + wait;
  const s = d.ctx.createBufferSource();
  const f = d.ctx.createBiquadFilter();
  const g = d.ctx.createGain();
  s.buffer = hiss;
  f.type = "bandpass";
  f.Q.value = 1.4;
  f.frequency.setValueAtTime(pitch, t);
  f.frequency.exponentialRampToValueAtTime(pitch * 1.7, t + len);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(loud, t + len * 0.3);
  g.gain.exponentialRampToValueAtTime(0.0001, t + len);
  s.connect(f).connect(g).connect(d.out);
  s.start(t, Math.random() * 0.2, len);
}

const SCALE = [0, 2, 4, 7, 9];
export function note(hex: string) {
  const { l, c } = hexLch(hex);
  const step = Math.round(l * 14);
  return { hz: 220 * 2 ** ((Math.floor(step / 5) * 12 + SCALE[step % 5]) / 12), wet: Math.min(1, c * 5) };
}

const buzz = (p: number | number[]) => {
  if (useStore.getState().settings.haptics && navigator.userActivation?.hasBeenActive) navigator.vibrate?.(p);
};

export const feel = {
  /** A fingernail on enamel. */
  tap: () => (tone(1900, 1500, 0.045, 0.12), buzz(6)),
  tick: () => tone(2600, 2300, 0.02, 0.05),
  /** A drop falling into the color you touched. */
  drop: (hex: string) => {
    const { hz, wet } = note(hex);
    tone(hz * 1.1, hz * 2, 0.16 + wet * 0.12, 0.35);
    tone(hz * 2.02, hz * 3.9, 0.09, 0.08 * wet, 0.03);
    buzz(12);
  },
  stroke: () => (brush(1400, 0.2, 0.16), buzz(8)),
  keep: (hex: string) => {
    const { hz } = note(hex);
    tone(1250, 900, 0.06, 0.18);
    tone(hz * 2, hz * 2, 0.3, 0.22, 0.05);
    buzz([10, 40, 14]);
  },
  lid: (open: boolean) => (tone(open ? 420 : 620, open ? 640 : 380, 0.09, 0.14, 0, "triangle"), brush(open ? 2600 : 1800, 0.12, 0.05)),
  no: () => (tone(230, 150, 0.16, 0.25, 0, "triangle"), buzz([18, 50, 18])),
  win: () => {
    [0, 4, 7, 12, 16].forEach((n, i) => tone(440 * 2 ** (n / 12), 440 * 2 ** (n / 12), 0.5, 0.2, i * 0.085));
    buzz([14, 50, 14, 50, 30]);
  },
};
