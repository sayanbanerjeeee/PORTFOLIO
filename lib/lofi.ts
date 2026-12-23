// Code-made lofi loop (Web Audio). No audio files, nothing to license.
// Rhodes-like chords, round bass, swung drums, sparse melody, vinyl crackle and tape wobble.
// If /audio/lofi.mp3 exists it is played instead (drop any free-licensed track there).

type Voice = { stop: (t: number) => void };

const BPM = 74;
const BEAT = 60 / BPM;
const STEP = BEAT / 4; // 16th notes
const SWING = 0.18; // delay of every second 16th, as a fraction of a step

// ii–V–I–vi in C with extensions, two bars each chord row = 8 bars loop
const CHORDS: number[][] = [
  [50, 53, 57, 60, 64], // Dm9   D F A C E
  [43, 53, 57, 59, 64], // G13   G F A B E
  [48, 52, 55, 59, 62], // Cmaj9 C E G B D
  [45, 52, 55, 60, 64], // Am9   A E G C E (voiced)
];
const BASS = [38, 31, 36, 33];
const SCALE = [60, 62, 64, 67, 69, 72, 74, 76];
const hz = (m: number) => 440 * Math.pow(2, (m - 69) / 12);

export class Lofi {
  private ctx: AudioContext;
  private master: GainNode;
  private bus: BiquadFilterNode;
  private wow: OscillatorNode;
  private wowGain: GainNode;
  private timer: ReturnType<typeof setInterval> | null = null;
  private nextTime = 0;
  private step = 0;
  private crackle: AudioBufferSourceNode | null = null;
  private noiseBuf: AudioBuffer;
  private file: HTMLAudioElement | null = null;
  private fileGain: GainNode | null = null;
  playing = false;

  constructor(ctx: AudioContext) {
    this.ctx = ctx;
    this.master = ctx.createGain();
    this.master.gain.value = 0;
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -18;
    comp.ratio.value = 3;
    this.master.connect(comp).connect(ctx.destination);

    // warm, dark tone for everything
    this.bus = ctx.createBiquadFilter();
    this.bus.type = "lowpass";
    this.bus.frequency.value = 2300;
    this.bus.Q.value = 0.4;
    const reverb = ctx.createConvolver();
    reverb.buffer = this.impulse(2.4);
    const wet = ctx.createGain();
    wet.gain.value = 0.28;
    this.bus.connect(this.master);
    this.bus.connect(reverb).connect(wet).connect(this.master);

    // tape wobble shared by pitched voices (detune in cents)
    this.wow = ctx.createOscillator();
    this.wow.frequency.value = 0.45;
    this.wowGain = ctx.createGain();
    this.wowGain.gain.value = 9;
    this.wow.connect(this.wowGain);
    this.wow.start();

    this.noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const d = this.noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }

  private impulse(sec: number) {
    const len = Math.floor(this.ctx.sampleRate * sec);
    const buf = this.ctx.createBuffer(2, len, this.ctx.sampleRate);
    for (let c = 0; c < 2; c++) {
      const d = buf.getChannelData(c);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3);
    }
    return buf;
  }

  // ---------- instruments ----------
  private keys(midi: number, t: number, dur: number, vel: number): Voice {
    const ctx = this.ctx;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vel, t + 0.012);
    g.gain.exponentialRampToValueAtTime(vel * 0.35, t + 0.6);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    const trem = ctx.createGain();
    trem.gain.value = 1;
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 4.2;
    const lfoG = ctx.createGain();
    lfoG.gain.value = 0.08;
    lfo.connect(lfoG).connect(trem.gain);
    const oscs: OscillatorNode[] = [];
    // Rhodes-ish: fundamental sine, soft 2nd partial, a quick bell tine on attack
    for (const [mult, type, amp, det] of [
      [1, "sine", 1, -4],
      [1, "triangle", 0.25, 5],
      [2, "sine", 0.18, 0],
      [7.02, "sine", 0.05, 0],
    ] as [number, OscillatorType, number, number][]) {
      const o = ctx.createOscillator();
      o.type = type;
      o.frequency.value = hz(midi) * mult;
      o.detune.value = det;
      this.wowGain.connect(o.detune);
      const og = ctx.createGain();
      og.gain.value = amp;
      if (mult > 5) og.gain.setTargetAtTime(0, t + 0.02, 0.05);
      o.connect(og).connect(g);
      o.start(t);
      o.stop(t + dur + 0.05);
      oscs.push(o);
    }
    lfo.start(t);
    lfo.stop(t + dur + 0.05);
    g.connect(trem).connect(this.bus);
    return { stop: (s) => oscs.forEach((o) => o.stop(s)) };
  }

  private bass(midi: number, t: number, dur: number) {
    const ctx = this.ctx;
    const o = ctx.createOscillator();
    o.type = "sine";
    o.frequency.value = hz(midi);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.32, t + 0.03);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(this.master);
    o.start(t);
    o.stop(t + dur + 0.05);
  }

  private kick(t: number) {
    const ctx = this.ctx;
    const o = ctx.createOscillator();
    o.frequency.setValueAtTime(120, t);
    o.frequency.exponentialRampToValueAtTime(42, t + 0.12);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.55, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.35);
    o.connect(g).connect(this.master);
    o.start(t);
    o.stop(t + 0.4);
  }

  private noiseHit(t: number, dur: number, type: BiquadFilterType, freq: number, gain: number, dest: AudioNode = this.bus) {
    const ctx = this.ctx;
    const s = ctx.createBufferSource();
    s.buffer = this.noiseBuf;
    const f = ctx.createBiquadFilter();
    f.type = type;
    f.frequency.value = freq;
    const g = ctx.createGain();
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f).connect(g).connect(dest);
    s.start(t, Math.random() * 1.5);
    s.stop(t + dur + 0.02);
  }

  private snare(t: number) {
    this.noiseHit(t, 0.22, "bandpass", 1800, 0.32);
    const o = this.ctx.createOscillator();
    o.frequency.setValueAtTime(190, t);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.12, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);
    o.connect(g).connect(this.bus);
    o.start(t);
    o.stop(t + 0.15);
  }

  private hat(t: number, open = false) {
    this.noiseHit(t, open ? 0.18 : 0.045, "highpass", 7000, open ? 0.07 : 0.06, this.master);
  }

  private startCrackle() {
    const ctx = this.ctx;
    const len = ctx.sampleRate * 4;
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      d[i] = (Math.random() * 2 - 1) * 0.012; // hiss
      if (Math.random() < 0.0004) d[i] += (Math.random() * 2 - 1) * 0.6; // pops
    }
    const s = ctx.createBufferSource();
    s.buffer = buf;
    s.loop = true;
    const f = ctx.createBiquadFilter();
    f.type = "bandpass";
    f.frequency.value = 2500;
    f.Q.value = 0.5;
    const g = ctx.createGain();
    g.gain.value = 0.5;
    s.connect(f).connect(g).connect(this.master);
    s.start();
    this.crackle = s;
  }

  // ---------- sequencer ----------
  private schedule(step: number, t: number) {
    const s16 = step % 16; // position in bar
    const bar = Math.floor(step / 16);
    const chordIdx = Math.floor(bar / 2) % CHORDS.length;
    const swing = s16 % 2 === 1 ? SWING * STEP : 0;
    const tt = t + swing;

    // drums: lazy boom-bap
    if (s16 === 0 || s16 === 10 || (s16 === 7 && bar % 2 === 1)) this.kick(tt);
    if (s16 === 4 || s16 === 12) this.snare(tt + 0.012);
    if (s16 % 2 === 0) this.hat(tt, s16 === 14 && bar % 4 === 3);
    else if (Math.random() < 0.25) this.hat(tt);

    // chords: on beat 1 of each chord, plus a soft re-strike
    if (bar % 2 === 0 && s16 === 0) {
      CHORDS[chordIdx].forEach((m, i) => this.keys(m, tt + i * 0.018, BEAT * 7.6, 0.07));
    }
    if (bar % 2 === 1 && s16 === 6) {
      CHORDS[chordIdx].slice(1).forEach((m, i) => this.keys(m, tt + i * 0.02, BEAT * 5, 0.045));
    }
    // bass
    if (s16 === 0) this.bass(BASS[chordIdx], tt, BEAT * 2.6);
    if (s16 === 10 && bar % 2 === 1) this.bass(BASS[chordIdx] + 7, tt, BEAT * 1.2);

    // sparse melody
    if ((s16 === 2 || s16 === 8 || s16 === 11) && Math.random() < 0.3) {
      const n = SCALE[Math.floor(Math.random() * SCALE.length)];
      this.keys(n + 12, tt, BEAT * 1.8, 0.035);
    }
  }

  private tick = () => {
    while (this.nextTime < this.ctx.currentTime + 0.25) {
      this.schedule(this.step, this.nextTime);
      this.nextTime += STEP;
      this.step++;
    }
  };

  async start() {
    if (this.playing) return;
    this.playing = true;
    await this.ctx.resume();
    const now = this.ctx.currentTime;
    this.master.gain.cancelScheduledValues(now);
    this.master.gain.setValueAtTime(this.master.gain.value, now);
    this.master.gain.linearRampToValueAtTime(0.55, now + 2.5);

    if (await this.tryFile()) return;
    if (!this.crackle) this.startCrackle();
    this.nextTime = now + 0.1;
    this.timer = setInterval(this.tick, 25);
  }

  private async tryFile() {
    if (this.file) {
      this.file.play().catch(() => {});
      return true;
    }
    try {
      const r = await fetch("/audio/lofi.mp3", { method: "HEAD" });
      if (!r.ok || !(r.headers.get("content-type") || "").includes("audio")) return false;
    } catch {
      return false;
    }
    const a = new Audio("/audio/lofi.mp3");
    a.loop = true;
    a.crossOrigin = "anonymous";
    const src = this.ctx.createMediaElementSource(a);
    this.fileGain = this.ctx.createGain();
    this.fileGain.gain.value = 0.8;
    src.connect(this.fileGain).connect(this.master);
    this.file = a;
    a.play().catch(() => {});
    return true;
  }

  stop() {
    if (!this.playing) return;
    this.playing = false;
    const now = this.ctx.currentTime;
    this.master.gain.cancelScheduledValues(now);
    this.master.gain.setValueAtTime(this.master.gain.value, now);
    this.master.gain.linearRampToValueAtTime(0, now + 1.2);
    setTimeout(() => {
      if (this.playing) return;
      if (this.timer) clearInterval(this.timer);
      this.timer = null;
      this.file?.pause();
    }, 1300);
  }
}
