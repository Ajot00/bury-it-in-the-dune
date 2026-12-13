// audio.js — WebAudio synthesis: no audio files, every sound is built from
// oscillators and filtered noise. A soft wind bed under everything, short
// percussive verbs for play / bury / exhume / hit / coin, and a two-note
// motif when a card comes up gilded. Starts on first user gesture.

let ctx = null;
let master = null;
let muted = false;
let windNodes = null;

export function initAudio() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
  } catch { return; }
  master = ctx.createGain();
  master.gain.value = muted ? 0 : 0.5;
  master.connect(ctx.destination);
  startWind();
}

export function toggleMute() {
  muted = !muted;
  if (master) master.gain.value = muted ? 0 : 0.5;
  return muted;
}
export function isMuted() { return muted; }

function startWind() {
  const len = ctx.sampleRate * 2;
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) {
    const white = Math.random() * 2 - 1;
    last = (last + 0.02 * white) / 1.02; // brown-ish rumble
    data[i] = last * 3.2;
  }
  const src = ctx.createBufferSource();
  src.buffer = buffer; src.loop = true;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass'; filter.frequency.value = 420; filter.Q.value = 0.6;
  const gain = ctx.createGain(); gain.gain.value = 0.05;
  const lfo = ctx.createOscillator(); lfo.frequency.value = 0.07;
  const lfoGain = ctx.createGain(); lfoGain.gain.value = 160;
  lfo.connect(lfoGain); lfoGain.connect(filter.frequency);
  src.connect(filter); filter.connect(gain); gain.connect(master);
  src.start(); lfo.start();
  windNodes = { src, filter, gain, lfo };
}

function tone(freq, dur, type = 'sine', vol = 0.2, slideTo = null, delay = 0) {
  if (!ctx || muted) return;
  const t0 = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  gain.gain.setValueAtTime(0, t0);
  gain.gain.linearRampToValueAtTime(vol, t0 + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain); gain.connect(master);
  osc.start(t0); osc.stop(t0 + dur + 0.05);
}

function noiseBurst(dur, freq, vol = 0.25, delay = 0) {
  if (!ctx || muted) return;
  const t0 = ctx.currentTime + delay;
  const len = Math.floor(ctx.sampleRate * dur);
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource(); src.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass'; filter.frequency.value = freq;
  const gain = ctx.createGain(); gain.gain.value = vol;
  src.connect(filter); filter.connect(gain); gain.connect(master);
  src.start(t0);
}

// One entry per game verb; pitch rises with depth so exhuming a gilded card
// literally sounds higher than exhuming a shallow one.
export const sfx = {
  click() { tone(660, 0.07, 'triangle', 0.12); },
  select() { tone(520, 0.08, 'triangle', 0.1, 700); },
  play() { noiseBurst(0.12, 2400, 0.14); tone(392, 0.14, 'triangle', 0.14); },
  bury() { noiseBurst(0.35, 700, 0.3); tone(196, 0.3, 'sine', 0.18, 98); },
  exhume(depth = 1) {
    noiseBurst(0.3, 1200, 0.22);
    const base = 330 * Math.pow(1.335, depth - 1);
    tone(base, 0.22, 'triangle', 0.18);
    tone(base * 1.5, 0.3, 'triangle', 0.16, null, 0.09);
    if (depth >= 3) tone(base * 2, 0.45, 'sine', 0.18, null, 0.18);
  },
  hit(big = false) {
    noiseBurst(big ? 0.25 : 0.14, big ? 900 : 1500, big ? 0.4 : 0.25);
    tone(big ? 110 : 160, 0.2, 'square', 0.1, 60);
  },
  block() { tone(240, 0.16, 'triangle', 0.16, 180); noiseBurst(0.08, 3000, 0.08); },
  hurt() { tone(220, 0.25, 'sawtooth', 0.12, 110); },
  heal() { tone(523, 0.25, 'sine', 0.14); tone(784, 0.35, 'sine', 0.12, null, 0.12); },
  coin() { tone(1318, 0.12, 'square', 0.07); tone(1760, 0.2, 'square', 0.07, null, 0.07); },
  draft() { tone(440, 0.18, 'triangle', 0.14); tone(554, 0.18, 'triangle', 0.14, null, 0.1); tone(659, 0.3, 'triangle', 0.14, null, 0.2); },
  storm() { noiseBurst(0.8, 600, 0.35); },
  phase() { tone(98, 0.7, 'sawtooth', 0.16, 65); tone(147, 0.7, 'sawtooth', 0.1, 98, 0.1); },
  win() { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.4, 'triangle', 0.16, null, i * 0.14)); },
  lose() { [392, 330, 262, 196].forEach((f, i) => tone(f, 0.5, 'triangle', 0.15, null, i * 0.18)); },
  turn() { tone(349, 0.12, 'triangle', 0.1); },
};

// ---- ambient motif --------------------------------------------------------
// A slow two-voice plucked motif in a desert scale, scheduled sparsely so
// it sits under the wind. Notes are chosen by a tiny Markov walk; the motif
// pauses itself when muted and never stacks oscillators.
const SCALE = [220, 261.63, 293.66, 329.63, 392, 440, 523.25];
let motifTimer = null;
let motifStep = 3;

export function startMotif() {
  if (motifTimer || !ctx) return;
  const tick = () => {
    motifTimer = setTimeout(tick, 1400 + Math.random() * 2200);
    if (muted || !ctx) return;
    motifStep = Math.max(0, Math.min(SCALE.length - 1,
      motifStep + [-2, -1, -1, 0, 1, 1, 2][Math.floor(Math.random() * 7)]));
    tone(SCALE[motifStep], 1.6, 'triangle', 0.045);
    if (Math.random() < 0.35) {
      tone(SCALE[Math.max(0, motifStep - 2)] / 2, 2.2, 'sine', 0.05, null, 0.05);
    }
  };
  motifTimer = setTimeout(tick, 900);
}

export function stopMotif() {
  if (motifTimer) clearTimeout(motifTimer);
  motifTimer = null;
}

// Intensity follows the screen: combat raises the wind, menus calm it.
export function setWindLevel(level) {
  if (!windNodes || !ctx) return;
  const target = 0.028 + Math.min(1, Math.max(0, level)) * 0.055;
  windNodes.gain.gain.linearRampToValueAtTime(target, ctx.currentTime + 0.8);
  windNodes.filter.frequency.linearRampToValueAtTime(
    360 + level * 320, ctx.currentTime + 0.8);
}

// One-shot arpeggio for screen transitions (map -> combat, act change).
export function transitionSting(up = true) {
  const notes = up ? [392, 523.25, 659.25] : [659.25, 523.25, 392];
  notes.forEach((f, i) => tone(f, 0.32, 'triangle', 0.1, null, i * 0.09));
}
// Soft tick for hover/selection changes, quieter than click().
export function tick() {
  tone(880, 0.04, 'sine', 0.05);
}
