// rng.js — seeded randomness, small math helpers, and localStorage save slots.
// Every random decision in a run flows through one mulberry32 stream seeded
// from the number shown on the map screen, so a run is reproducible from its
// seed alone. No Math.random anywhere in the game.

export function makeRng(seed) {
  let a = (seed >>> 0) || 1;
  const next = () => {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return {
    next,
    // integer in [lo, hi] inclusive
    int(lo, hi) { return lo + Math.floor(next() * (hi - lo + 1)); },
    // float in [lo, hi)
    range(lo, hi) { return lo + next() * (hi - lo); },
    chance(p) { return next() < p; },
    pick(arr) { return arr[Math.floor(next() * arr.length)]; },
    // weighted pick: entries are [value, weight] pairs
    weighted(pairs) {
      let total = 0;
      for (const [, w] of pairs) total += w;
      let roll = next() * total;
      for (const [v, w] of pairs) { roll -= w; if (roll <= 0) return v; }
      return pairs[pairs.length - 1][0];
    },
    shuffle(arr) {
      const out = arr.slice();
      for (let i = out.length - 1; i > 0; i--) {
        const j = Math.floor(next() * (i + 1));
        [out[i], out[j]] = [out[j], out[i]];
      }
      return out;
    },
    // k distinct items, order randomised
    sample(arr, k) { return this.shuffle(arr).slice(0, Math.min(k, arr.length)); },
    // expose/restore the raw state so a saved run resumes the same stream
    get state() { return a >>> 0; },
    set state(v) { a = v >>> 0; },
  };
}

// A second, independent stream for purely cosmetic jitter (particle spread,
// dune speckle). Keeping it separate means visual noise can never change
// gameplay outcomes for a given seed.
export const fxRng = makeRng(0xD0DE5EED);

export const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const easeOut = (t) => 1 - Math.pow(1 - t, 3);
export const easeInOut = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);

// Roman numerals for act / phase labels (acts only ever reach III).
export function roman(n) {
  return ['0', 'I', 'II', 'III', 'IV', 'V'][n] || String(n);
}

// ---- save slots -----------------------------------------------------------
// One run slot plus a tiny meta record (runs played, best act, wins). Both
// live in localStorage; failures (private mode, quota) are swallowed so the
// game always stays playable without persistence.
const RUN_KEY = 'bury-dune-run-v1';
const META_KEY = 'bury-dune-meta-v1';

export function saveRun(data) {
  try { localStorage.setItem(RUN_KEY, JSON.stringify(data)); return true; }
  catch { return false; }
}
export function loadRun() {
  try {
    const raw = localStorage.getItem(RUN_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch { return null; }
}
export function clearRun() {
  try { localStorage.removeItem(RUN_KEY); } catch { /* nothing to clear */ }
}
export function loadMeta() {
  try {
    const raw = localStorage.getItem(META_KEY);
    if (raw) return JSON.parse(raw);
  } catch { /* fall through to defaults */ }
  return { runs: 0, wins: 0, bestAct: 0, bestRooms: 0 };
}
export function saveMeta(meta) {
  try { localStorage.setItem(META_KEY, JSON.stringify(meta)); } catch { /* ignore */ }
}

// Format a seed the way the map screen shows it: grouped digits, stable width.
export function formatSeed(seed) {
  return String(seed >>> 0).padStart(8, '0').replace(/(\d{4})(\d{4})/, '$1-$2');
}

// Deterministic string hash, used to derive per-node encounter seeds from the
// run seed so revisiting a node description never re-rolls its contents.
export function hashStr(s) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

// ---- geometry / timing helpers shared by renderers ------------------------
export function dist2(ax, ay, bx, by) {
  const dx = ax - bx, dy = ay - by;
  return dx * dx + dy * dy;
}
export function pointInRect(px, py, r) {
  return px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h;
}
// Critically-damped-ish approach for animated counters (HP bars, gold).
export function approach(current, target, dt, rate = 9) {
  const step = (target - current) * Math.min(1, dt * rate);
  return Math.abs(target - current) < 0.05 ? target : current + step;
}
// Pulse in [0,1] for glows and available-node rings.
export function pulse(t, speed = 3) {
  return 0.5 + 0.5 * Math.sin(t * speed);
}
// Seeded speckle positions for sand texture: stable per seed, no storage.
export function speckle(seed, count, w, h) {
  const rng = makeRng(seed);
  const pts = [];
  for (let i = 0; i < count; i++) {
    pts.push({ x: rng.range(0, w), y: rng.range(0, h), r: rng.range(1, 3.2) });
  }
  return pts;
}
// Split a long label into lines that fit maxChars, for event bodies.
export function wrapWords(s, maxChars) {
  const lines = [];
  let line = '';
  for (const word of s.split(' ')) {
    const trial = line ? `${line} ${word}` : word;
    if (trial.length > maxChars && line) { lines.push(line); line = word; }
    else line = trial;
  }
  if (line) lines.push(line);
  return lines;
}

// Weighted sample without replacement (draft rarity rolls, shop stock).
export function weightedSample(rng, pairs, k) {
  const pool = pairs.slice();
  const out = [];
  while (out.length < k && pool.length) {
    const value = rng.weighted(pool);
    out.push(value);
    pool.splice(pool.findIndex(([v]) => v === value), 1);
  }
  return out;
}
// Stable per-act seed derivation: act maps differ but reproduce from the
// run seed shown on the map screen.
export function actSeed(seed, act) {
  return (seed ^ Math.imul(act, 0x9E3779B1)) >>> 0;
}
