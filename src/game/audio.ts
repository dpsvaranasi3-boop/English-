/**
 * Procedural audio engine (Web Audio API).
 * All sound effects and music are synthesised — no external assets required.
 */

let ctx: AudioContext | null = null;
let masterGain: GainNode | null = null;
let musicGain: GainNode | null = null;
let sfxGain: GainNode | null = null;
let ambienceGain: GainNode | null = null;
let musicNodes: { stop: () => void } | null = null;
let ambienceNodes: { stop: () => void } | null = null;

export interface AudioSettings {
  master: number; // 0..1
  music: number;
  sfx: number;
  muted: boolean;
}

const settings: AudioSettings = { master: 0.8, music: 0.5, sfx: 0.9, muted: false };

function ensureCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!ctx) {
    const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return null;
    try {
      ctx = new Ctor();
    } catch {
      return null;
    }
    masterGain = ctx.createGain();
    masterGain.connect(ctx.destination);
    musicGain = ctx.createGain();
    musicGain.connect(masterGain);
    sfxGain = ctx.createGain();
    sfxGain.connect(masterGain);
    ambienceGain = ctx.createGain();
    ambienceGain.connect(masterGain);
    applyGains();
  }
  if (ctx.state === 'suspended') void ctx.resume();
  return ctx;
}

function applyGains() {
  if (!ctx || !masterGain || !musicGain || !sfxGain || !ambienceGain) return;
  const m = settings.muted ? 0 : settings.master;
  masterGain.gain.value = m;
  musicGain.gain.value = settings.music;
  sfxGain.gain.value = settings.sfx;
  ambienceGain.gain.value = settings.sfx * 0.35;
}

export function configureAudio(patch: Partial<AudioSettings>) {
  Object.assign(settings, patch);
  applyGains();
}

export function getAudioSettings(): AudioSettings {
  return { ...settings };
}

/** Call on first user gesture. */
export function initAudio() {
  ensureCtx();
}

// ── Shared helpers ──
function tone(opts: {
  freq: number;
  start: number;
  dur: number;
  type?: OscillatorType;
  vol?: number;
  dest?: AudioNode;
  slideTo?: number;
}) {
  const c = ensureCtx();
  if (!c || !sfxGain) return;
  const osc = c.createOscillator();
  const g = c.createGain();
  osc.type = opts.type ?? 'sine';
  const t0 = c.currentTime + opts.start;
  osc.frequency.setValueAtTime(opts.freq, t0);
  if (opts.slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, opts.slideTo), t0 + opts.dur);
  const peak = opts.vol ?? 0.25;
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(peak, t0 + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + opts.dur);
  osc.connect(g);
  g.connect(opts.dest ?? sfxGain);
  osc.start(t0);
  osc.stop(t0 + opts.dur + 0.05);
}

function noiseBurst(opts: { start: number; dur: number; vol?: number; freq?: number; q?: number; type?: BiquadFilterType }) {
  const c = ensureCtx();
  if (!c || !sfxGain) return;
  const frames = Math.floor(c.sampleRate * opts.dur);
  const buffer = c.createBuffer(1, frames, c.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < frames; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / frames);
  const src = c.createBufferSource();
  src.buffer = buffer;
  const filter = c.createBiquadFilter();
  filter.type = opts.type ?? 'bandpass';
  filter.frequency.value = opts.freq ?? 1200;
  filter.Q.value = opts.q ?? 1;
  const g = c.createGain();
  g.gain.value = opts.vol ?? 0.4;
  src.connect(filter);
  filter.connect(g);
  g.connect(sfxGain);
  const t0 = c.currentTime + opts.start;
  src.start(t0);
}

// ── Public SFX ──
export function sfxHover() {
  tone({ freq: 880, start: 0, dur: 0.07, type: 'sine', vol: 0.08 });
}
export function sfxClick() {
  tone({ freq: 620, start: 0, dur: 0.09, type: 'triangle', vol: 0.22 });
  tone({ freq: 1240, start: 0.02, dur: 0.08, type: 'sine', vol: 0.1 });
  noiseBurst({ start: 0, dur: 0.05, vol: 0.12, freq: 2500 });
}
export function sfxCorrect() {
  const notes = [523.25, 659.25, 783.99, 1046.5];
  notes.forEach((f, i) => tone({ freq: f, start: i * 0.07, dur: 0.34, type: 'triangle', vol: 0.22 }));
  noiseBurst({ start: 0, dur: 0.25, vol: 0.05, freq: 3200, q: 0.6 });
}
export function sfxWrong() {
  tone({ freq: 196, start: 0, dur: 0.32, type: 'sawtooth', vol: 0.14, slideTo: 150 });
  tone({ freq: 98, start: 0.04, dur: 0.3, type: 'triangle', vol: 0.16 });
}
export function sfxWhoosh() {
  noiseBurst({ start: 0, dur: 0.5, vol: 0.28, freq: 700, q: 0.4, type: 'bandpass' });
  tone({ freq: 240, start: 0, dur: 0.4, type: 'sine', vol: 0.07, slideTo: 520 });
}
export function sfxTick() {
  tone({ freq: 1400, start: 0, dur: 0.05, type: 'square', vol: 0.05 });
}
export function sfxStreak() {
  [784, 988, 1175, 1568].forEach((f, i) => tone({ freq: f, start: i * 0.05, dur: 0.22, type: 'sine', vol: 0.16 }));
}
export function sfxAchievement() {
  [523, 659, 784, 1047, 1319].forEach((f, i) => tone({ freq: f, start: i * 0.09, dur: 0.5, type: 'triangle', vol: 0.2 }));
}

// ── Ambience: room tone + ceiling fan hum ──
export function startAmbience() {
  const c = ensureCtx();
  if (!c || !ambienceGain || ambienceNodes) return;

  // Soft brown-ish noise for room tone
  const frames = c.sampleRate * 2;
  const buffer = c.createBuffer(1, frames, c.sampleRate);
  const data = buffer.getChannelData(0);
  let last = 0;
  for (let i = 0; i < frames; i++) {
    const white = Math.random() * 2 - 1;
    last = (last + 0.02 * white) / 1.02;
    data[i] = last * 3.2;
  }
  const src = c.createBufferSource();
  src.buffer = buffer;
  src.loop = true;
  const lp = c.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.value = 420;
  const ng = c.createGain();
  ng.gain.value = 0.05;
  src.connect(lp);
  lp.connect(ng);
  ng.connect(ambienceGain);
  src.start();

  // Fan hum: low oscillator with slow amplitude wobble
  const fan = c.createOscillator();
  fan.type = 'sine';
  fan.frequency.value = 58;
  const fanGain = c.createGain();
  fanGain.gain.value = 0.016;
  const lfo = c.createOscillator();
  lfo.frequency.value = 0.9;
  const lfoGain = c.createGain();
  lfoGain.gain.value = 0.008;
  lfo.connect(lfoGain);
  lfoGain.connect(fanGain.gain);
  fan.connect(fanGain);
  fanGain.connect(ambienceGain);
  fan.start();
  lfo.start();

  ambienceNodes = {
    stop: () => {
      try { src.stop(); fan.stop(); lfo.stop(); } catch { /* already stopped */ }
    },
  };
}

export function stopAmbience() {
  ambienceNodes?.stop();
  ambienceNodes = null;
}

// ── Cinematic music pad ──
export function startMusic() {
  const c = ensureCtx();
  if (!c || !musicGain || musicNodes) return;

  const chordSets = [
    [220.0, 277.18, 329.63], // A minor-ish
    [196.0, 246.94, 293.66], // G
    [174.61, 220.0, 261.63], // F
    [164.81, 207.65, 246.94], // E-ish
  ];
  let step = 0;
  const oscs: OscillatorNode[] = [];
  const g = c.createGain();
  g.gain.value = 0.0;
  const lp = c.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.value = 900;
  g.connect(lp);
  lp.connect(musicGain);

  const makeVoice = (freq: number) => {
    const o = c.createOscillator();
    o.type = 'triangle';
    o.frequency.value = freq;
    const og = c.createGain();
    og.gain.value = 0.16;
    o.connect(og);
    og.connect(g);
    o.start();
    oscs.push(o);
  };

  chordSets[0].forEach(makeVoice);
  g.gain.linearRampToValueAtTime(0.12, c.currentTime + 3);

  const timer = window.setInterval(() => {
    step = (step + 1) % chordSets.length;
    const chord = chordSets[step];
    oscs.forEach((o, i) => {
      const target = chord[i % chord.length];
      o.frequency.linearRampToValueAtTime(target, c.currentTime + 2.4);
    });
  }, 8000);

  musicNodes = {
    stop: () => {
      window.clearInterval(timer);
      try {
        g.gain.linearRampToValueAtTime(0, c.currentTime + 1);
        window.setTimeout(() => oscs.forEach((o) => { try { o.stop(); } catch { /* noop */ } }), 1200);
      } catch { /* noop */ }
    },
  };
}

export function stopMusic() {
  musicNodes?.stop();
  musicNodes = null;
}
