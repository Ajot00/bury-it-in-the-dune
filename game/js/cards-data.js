// cards-data.js — the 80 core cards: 10 archetypes x 8 epithets.
// Each archetype is a distinct mechanic (slash, guard, volley, venom, kindle,
// draw, mend, shatter, siphon, quake); each epithet bends cost, numbers,
// rarity and a rider effect. Every one of the 80 combinations has its own
// name, cost and numbers. Buried, a card has 3 depth forms (x1 / x2 / x3
// gilded), so the pool the player can actually hold is 80 x 3 = 240 cards.

export const ARCHETYPES = [
  { key: 'slash',   kind: 'attack', color: '#c0392b', icon: 'fang',
    names: ['Dune Fang', 'Glass Fang', 'Ember Fang', 'Oasis Fang', 'Sirocco Fang', 'Salt Fang', 'Mirage Fang', 'Gilded Fang'],
    base: { cost: 1, dmg: 6 } },
  { key: 'guard',   kind: 'skill', color: '#148f7a', icon: 'shield',
    names: ['Sandwall', 'Glass Aegis', 'Ember Bulwark', 'Oasis Veil', 'Sirocco Screen', 'Salt Rampart', 'Mirage Shroud', 'Gilded Bastion'],
    base: { cost: 1, block: 8 } },
  { key: 'volley',  kind: 'attack', color: '#d35400', icon: 'arrows',
    names: ['Dune Volley', 'Glass Rain', 'Ember Volley', 'Oasis Volley', 'Sirocco Volley', 'Salt Volley', 'Mirage Volley', 'Gilded Volley'],
    base: { cost: 1, dmg: 3, hits: 2 } },
  { key: 'venom',   kind: 'attack', color: '#6c3483', icon: 'drop',
    names: ['Scorpion Kiss', 'Glass Venom', 'Ember Sting', 'Oasis Toxin', 'Sirocco Venom', 'Salt Venom', 'Mirage Venom', 'Gilded Venom'],
    base: { cost: 1, dmg: 3, poison: 4 } },
  { key: 'kindle',  kind: 'attack', color: '#e67e22', icon: 'flame',
    names: ['Kindle the Dune', 'Glass Kindle', 'Ember Kindle', 'Oasis Kindle', 'Sirocco Kindle', 'Salt Kindle', 'Mirage Kindle', 'Gilded Kindle'],
    base: { cost: 1, dmg: 4, heat: 2 } },
  { key: 'draw',    kind: 'skill', color: '#2471a3', icon: 'eye',
    names: ['Read the Dunes', 'Glass Reading', 'Ember Reading', 'Oasis Reading', 'Sirocco Reading', 'Salt Reading', 'Mirage Reading', 'Gilded Reading'],
    base: { cost: 0, draw: 2 } },
  { key: 'mend',    kind: 'skill', color: '#1e8449', icon: 'leaf',
    names: ['Oasis Mend', 'Glass Mend', 'Ember Mend', 'Deep Mend', 'Sirocco Mend', 'Salt Mend', 'Mirage Mend', 'Gilded Mend'],
    base: { cost: 1, heal: 4, block: 5 } },
  { key: 'shatter', kind: 'attack', color: '#7d6608', icon: 'crack',
    names: ['Shatter Dune', 'Shatter Glass', 'Shatter Ember', 'Shatter Oasis', 'Shatter Sirocco', 'Shatter Salt', 'Shatter Mirage', 'Shatter Gilding'],
    base: { cost: 2, dmg: 9, vuln: 2 } },
  { key: 'siphon',  kind: 'attack', color: '#922b21', icon: 'moon',
    names: ['Dune Siphon', 'Glass Siphon', 'Ember Siphon', 'Oasis Siphon', 'Sirocco Siphon', 'Salt Siphon', 'Mirage Siphon', 'Gilded Siphon'],
    base: { cost: 1, dmg: 5, heal: 3 } },
  { key: 'quake',   kind: 'attack', color: '#935116', icon: 'wave',
    names: ['Dune Quake', 'Glass Quake', 'Ember Quake', 'Oasis Quake', 'Sirocco Quake', 'Salt Quake', 'Mirage Quake', 'Gilded Quake'],
    base: { cost: 2, dmg: 7, aoe: true } },
];

// Epithets bend the archetype. `scale` multiplies the headline numbers,
// `cost` shifts energy, `rider` adds a secondary effect, `rarity` drives the
// frame colour (0 common sand, 1 uncommon teal, 2 rare gold).
export const EPITHETS = [
  { key: 'dune',    label: 'of the Dune',    scale: 1.0,  cost: 0, rarity: 0, rider: {} },
  { key: 'glass',   label: 'of Glass',       scale: 1.35, cost: 0, rarity: 1, rider: { exhaust: true } },
  { key: 'ember',   label: 'of Embers',      scale: 1.15, cost: 0, rarity: 0, rider: { heat: 1 } },
  { key: 'oasis',   label: 'of the Oasis',   scale: 0.9,  cost: 0, rarity: 1, rider: { heal: 2 } },
  { key: 'sirocco', label: 'of the Sirocco', scale: 1.1,  cost: -1, rarity: 1, rider: { draw: 1 } },
  { key: 'salt',    label: 'of Salt',        scale: 1.2,  cost: 0, rarity: 0, rider: { block: 3 } },
  { key: 'mirage',  label: 'of the Mirage',  scale: 1.25, cost: 0, rarity: 2, rider: { draw: 1, retain: true } },
  { key: 'gilded',  label: 'the Gilded',     scale: 1.55, cost: 1, rarity: 2, rider: { block: 4 } },
];

const NUM_KEYS = ['dmg', 'block', 'poison', 'heal', 'draw', 'heat', 'vuln'];

function buildCard(arch, epi, archIdx, epiIdx) {
  const def = {
    id: archIdx * 8 + epiIdx,
    name: arch.names[epiIdx],
    arch: arch.key, epi: epi.key, epiLabel: epi.label,
    kind: arch.kind, color: arch.color, icon: arch.icon,
    rarity: epi.rarity,
    cost: Math.max(0, arch.base.cost + epi.cost),
    hits: arch.base.hits || 1,
    aoe: !!arch.base.aoe,
    exhaust: false, retain: false,
    dmg: 0, block: 0, poison: 0, heal: 0, draw: 0, heat: 0, vuln: 0,
  };
  for (const k of NUM_KEYS) {
    const baseVal = arch.base[k] || 0;
    if (baseVal) def[k] = Math.max(1, Math.round(baseVal * epi.scale));
  }
  for (const [k, v] of Object.entries(epi.rider)) {
    if (typeof v === 'boolean') def[k] = v;
    else def[k] = (def[k] || 0) + v;
  }
  // Sirocco draw cards would draw 3 for free; keep the engine honest.
  if (def.arch === 'draw') def.draw = Math.min(def.draw, 3);
  def.text = cardText(def, 1, false);
  return def;
}

export const CARDS = [];
ARCHETYPES.forEach((arch, ai) => {
  EPITHETS.forEach((epi, ei) => CARDS.push(buildCard(arch, epi, ai, ei)));
});
export const CARD_COUNT = CARDS.length;        // 80 core cards
export const DEPTH_FORMS = 3;                  // depth I / II / III gilded
export const TOTAL_CARDS = CARD_COUNT * DEPTH_FORMS; // 240

export function cardByName(name) {
  return CARDS.find((c) => c.name === name);
}

// Effective numbers for one instance: upgraded (+) is +40% (rounded up),
// depth multiplies everything, depth III adds the +2 gilding bonus to damage.
export function cardValues(def, { up = false, depth = 1 } = {}) {
  const mult = depth * (up ? 1.4 : 1);
  const v = { cost: def.cost, hits: def.hits, aoe: def.aoe };
  for (const k of NUM_KEYS) {
    v[k] = def[k] ? Math.max(1, Math.round(def[k] * mult)) : 0;
  }
  if (depth >= 3 && v.dmg) v.dmg += 2; // the gilding itself bites
  return v;
}

// Human-readable effect lines, regenerated for depth/upgraded forms so the
// card face always reconciles with what the engine will actually do.
export function cardText(def, depth = 1, up = false) {
  const v = cardValues(def, { up, depth });
  const parts = [];
  if (v.dmg) {
    let s = `Deal ${v.dmg}`;
    if (v.hits > 1) s += ` x${v.hits}`;
    if (v.aoe) s += ' to ALL';
    parts.push(s);
  }
  if (v.poison) parts.push(`Poison ${v.poison}`);
  if (v.vuln) parts.push(`Vulnerable ${v.vuln}`);
  if (v.block) parts.push(`Block ${v.block}`);
  if (v.heal) parts.push(`Heal ${v.heal}`);
  if (v.draw) parts.push(`Draw ${v.draw}`);
  if (v.heat) parts.push(`Heat +${v.heat}`);
  if (def.exhaust) parts.push('Exhaust');
  if (def.retain) parts.push('Retain');
  return parts.join('. ') + '.';
}

export function depthName(def, depth) {
  if (depth >= 3) return `Gilded ${def.name}`;
  if (depth === 2) return `Deep ${def.name}`;
  return def.name;
}

// The nomad starts with twelve distinct named cards — no duplicate starters,
// five of them rare-framed — so the first hand already shows the real game:
// a 4-damage fang worth burying, a big wall worth carrying, an exhaust card.
export const STARTER_NAMES = [
  'Glass Fang',        // 8 dmg, exhaust — bury target or finisher
  'Dune Fang',         // 6 dmg
  'Mirage Fang',       // 8 dmg rare, draw 1, retain
  'Sandwall',          // block 8
  'Gilded Bastion',    // block 16 rare, cost 2 — the carry-over wall
  'Oasis Veil',        // block 7, heal 2
  'Mirage Volley',     // 4x2 rare, draw 1, retain
  'Scorpion Kiss',     // 3 dmg + poison 4
  'Kindle the Dune',   // 4 dmg + heat 2 — the 4 that exhumes for 14
  'Read the Dunes',    // draw 2, cost 0
  'Mirage Reading',    // draw 3 rare, retain
  'Shatter Mirage',    // 11 dmg + vulnerable 3 rare, cost 2
];

let uidCounter = 1;
export function makeInstance(defId, up = false) {
  return { uid: uidCounter++, defId, up: !!up };
}
export function setUidFloor(n) { uidCounter = Math.max(uidCounter, n); }

// Draft pool weights by rarity; later acts skew rarer and sometimes offer an
// already-upgraded card, which is how a deck earns its (+) faces honestly.
export function draftOffers(rng, act, count = 3, nodeType = 'combat') {
  const offers = [];
  const usedArch = new Set();
  let guard = 0;
  while (offers.length < count && guard++ < 200) {
    const rarity = rng.weighted([[0, 52 - act * 6], [1, 34], [2, 14 + act * 6]]);
    const pool = CARDS.filter((c) => c.rarity === rarity && !usedArch.has(c.arch));
    if (!pool.length) continue;
    const def = rng.pick(pool);
    usedArch.add(def.arch);
    offers.push({ defId: def.id, up: rng.chance(0.12 + act * 0.08) });
  }
  // Elite pity: spoils from an elite or boss always hold at least one RARE,
  // so the hardest fights never pay out three commons.
  if ((nodeType === 'elite' || nodeType === 'boss') &&
      !offers.some((o) => CARDS[o.defId].rarity === 2)) {
    const keptArch = new Set(offers.slice(0, -1).map((o) => CARDS[o.defId].arch));
    const pool = CARDS.filter((c) => c.rarity === 2 && !keptArch.has(c.arch));
    const def = rng.pick(pool);
    offers[offers.length - 1] = { defId: def.id, up: rng.chance(0.12 + act * 0.08) };
  }
  return offers;
}

// Shop stock: five cards, priced by rarity, one slot always rare.
export function shopStock(rng, act) {
  const stock = [];
  const used = new Set();
  const rarities = [0, 0, 1, 1, 2];
  for (const rarity of rarities) {
    let def = null;
    for (let tries = 0; tries < 60 && !def; tries++) {
      const cand = rng.pick(CARDS.filter((c) => c.rarity === rarity));
      if (!used.has(cand.id)) def = cand;
    }
    if (!def) continue;
    used.add(def.id);
    const price = Math.round((45 + rarity * 40 + act * 8) * rng.range(0.9, 1.15));
    stock.push({ defId: def.id, up: rng.chance(0.15), price, sold: false });
  }
  return stock;
}

// Synergy tags: the combo each archetype actually plays in this engine
// (vulnerable multiplies damage x1.5, block halves instead of vanishing,
// poison ticks at turn start, heat burns at 9 and burying vents it).
const ARCH_TAGS = {
  slash: 'COMBO: VULN +50%', guard: 'BLOCK HALVES, STAYS',
  volley: 'MULTI-HIT', venom: 'POISON TICKS DOWN',
  kindle: 'HEAT: BURY VENTS', draw: 'CYCLE THE DECK',
  mend: 'HEAL + BLOCK', shatter: 'VULN: +50% DMG',
  siphon: 'DMG HEALS YOU', quake: 'HITS ALL FOES',
};
const RIDER_TAGS = {
  mirage: 'RETAIN+DRAW', glass: 'EXHAUST',
  sirocco: 'CHEAP+DRAW', gilded: 'BIG NUMBERS',
  salt: 'BLOCK RIDER', oasis: 'HEAL RIDER', ember: 'HEAT RIDER',
};
export function synergyTag(def) { return ARCH_TAGS[def.arch] || 'BURY TO DEEPEN'; }
export function riderTag(def) { return RIDER_TAGS[def.epi] || 'BURY x3'; }

export const RARITY_NAMES = ['Common', 'Uncommon', 'Rare'];
export const RARITY_COLORS = ['#b08968', '#148f7a', '#d4a017'];
