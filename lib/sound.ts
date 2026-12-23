// Code-made UI sounds and the lofi soundtrack. No audio files needed.
import { Lofi } from "./lofi";

let ctx: AudioContext | null = null;
let lofi: Lofi | null = null;

const audio = () => (ctx ??= new AudioContext());

export function playClick() {
  if (typeof window === "undefined") return;
  const c = audio();
  const len = Math.floor(c.sampleRate * 0.04);
  const buf = c.createBuffer(1, len, c.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 6);
  const src = c.createBufferSource();
  src.buffer = buf;
  const f = c.createBiquadFilter();
  f.type = "bandpass";
  f.frequency.value = 2400;
  f.Q.value = 1.2;
  const g = c.createGain();
  g.gain.value = 0.3;
  src.connect(f).connect(g).connect(c.destination);
  src.start();
}

// Soft air sweep for scene transitions.
export function playWhoosh() {
  if (typeof window === "undefined") return;
  const c = audio();
  const t = c.currentTime;
  const len = Math.floor(c.sampleRate * 1.1);
  const buf = c.createBuffer(1, len, c.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  const s = c.createBufferSource();
  s.buffer = buf;
  const f = c.createBiquadFilter();
  f.type = "bandpass";
  f.Q.value = 0.9;
  f.frequency.setValueAtTime(300, t);
  f.frequency.exponentialRampToValueAtTime(2600, t + 0.45);
  f.frequency.exponentialRampToValueAtTime(500, t + 1.05);
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(0.12, t + 0.35);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 1.08);
  s.connect(f).connect(g).connect(c.destination);
  s.start(t);
}

export function setMusic(on: boolean) {
  if (typeof window === "undefined") return;
  if (!on && !lofi) return;
  lofi ??= new Lofi(audio());
  if (on) lofi.start();
  else lofi.stop();
}
