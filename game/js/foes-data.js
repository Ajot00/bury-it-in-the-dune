// foes-data.js — 48 foes (16 kinds x 3 ranks) and 9 bosses (3 per act).
// Each kind owns a body plan for the painter, a palette, and an intent cycle;
// each rank (Dune / Glass / Gilded) scales health and damage and rotates the
// cycle, so the same kind fights differently at every rank. Intents are
// honest: what the badge says is exactly what resolves at end of turn.

export const RANKS = [
  { key: 'dune',   label: '',        hp: 1.0,  dmg: 0 },
  { key: 'glass',  label: 'Glass ',  hp: 1.45, dmg: 2 },
  { key: 'gilded', label: 'Gilded ', hp: 1.95, dmg: 4 },
];

// Intent shorthand: A=attack, B=self block, U=buff strength, S=sandstorm
// (buries a random hand card), W=weaken (player draws 1 fewer next turn),
// H=heal self. Numbers are base values before rank/act scaling.
export const FOE_KINDS = [
  { key: 'scorpion', name: 'Dune Scorpion', body: 'scorpion', hp: 46, hue: '#c0392b', accent: '#f39c12',
    cycle: [['A', 9, 'STING'], ['A', 11, 'STING'], ['B', 10, 'BURROW']] },
  { key: 'djinn', name: 'Sand Djinn', body: 'djinn', hp: 52, hue: '#148f7a', accent: '#f1c40f',
    cycle: [['S', 0, 'SANDSTORM'], ['U', 2, 'GATHER'], ['A', 6, 'GUST']] },
  { key: 'scarab', name: 'Sun Scarab', body: 'scarab', hp: 38, hue: '#2874a6', accent: '#f39c12',
    cycle: [['B', 8, 'SHELL'], ['A', 7, 'RAM'], ['A', 7, 'RAM']] },
  { key: 'serpent', name: 'Glass Serpent', body: 'serpent', hp: 44, hue: '#6c3483', accent: '#aed6f1',
    cycle: [['A', 8, 'BITE'], ['W', 0, 'HISS'], ['A', 12, 'STRIKE']] },
  { key: 'jackal', name: 'Jackal Raider', body: 'jackal', hp: 48, hue: '#935116', accent: '#f9e79f',
    cycle: [['A', 10, 'SLASH'], ['A', 6, 'DART'], ['U', 2, 'HOWL']] },
  { key: 'golem', name: 'Salt Golem', body: 'golem', hp: 72, hue: '#7f8c8d', accent: '#f5f5f5',
    cycle: [['B', 12, 'HARDEN'], ['A', 14, 'SLAM'], ['A', 9, 'SWEEP']] },
  { key: 'moth', name: 'Mirage Moth', body: 'moth', hp: 36, hue: '#af7ac5', accent: '#fdebd0',
    cycle: [['W', 0, 'GLARE'], ['A', 9, 'DIVE'], ['H', 8, 'DRINK']] },
  { key: 'crab', name: 'Oasis Crab', body: 'crab', hp: 54, hue: '#cb4335', accent: '#148f7a',
    cycle: [['A', 8, 'PINCH'], ['B', 10, 'CLAMP'], ['A', 11, 'CRUSH']] },
  { key: 'vulture', name: 'Carrion Kite', body: 'bird', hp: 40, hue: '#566573', accent: '#f39c12',
    cycle: [['A', 9, 'TALON'], ['U', 2, 'CIRCLE'], ['A', 13, 'PLUNGE']] },
  { key: 'sphinx', name: 'Riddle Sphinx', body: 'sphinx', hp: 64, hue: '#b7950b', accent: '#148f7a',
    cycle: [['W', 0, 'RIDDLE'], ['A', 12, 'PAW'], ['B', 12, 'STONE']] },
  { key: 'wraith', name: 'Heat Wraith', body: 'wraith', hp: 42, hue: '#e67e22', accent: '#f9e79f',
    cycle: [['A', 10, 'SEAR'], ['S', 0, 'HEATWAVE'], ['A', 10, 'SEAR']] },
  { key: 'hyena', name: 'Dune Hyena', body: 'jackal', hp: 44, hue: '#a04000', accent: '#f5cba7',
    cycle: [['A', 7, 'SNAP'], ['A', 7, 'SNAP'], ['A', 12, 'LUNGE']] },
  { key: 'tortoise', name: 'Dune Tortoise', body: 'scarab', hp: 68, hue: '#1e8449', accent: '#f9e79f',
    cycle: [['B', 14, 'WITHDRAW'], ['A', 10, 'BUTT'], ['H', 10, 'BASK']] },
  { key: 'imp', name: 'Ember Imp', body: 'djinn', hp: 34, hue: '#d35400', accent: '#f1c40f',
    cycle: [['A', 8, 'SPARK'], ['A', 8, 'SPARK'], ['U', 3, 'FLARE']] },
  { key: 'lancer', name: 'Salt Lancer', body: 'jackal', hp: 56, hue: '#2e86c1', accent: '#f5f5f5',
    cycle: [['U', 2, 'AIM'], ['A', 15, 'LANCE'], ['B', 8, 'GUARD']] },
  { key: 'oracle', name: 'Mirage Oracle', body: 'wraith', hp: 50, hue: '#7d3c98', accent: '#aed6f1',
    cycle: [['S', 0, 'MIRAGE'], ['A', 11, 'PROPHECY'], ['W', 0, 'OMENS']] },
];

export const FOES = [];
FOE_KINDS.forEach((kind, ki) => {
  RANKS.forEach((rank, ri) => {
    FOES.push({
      id: ki * 3 + ri,
      kind: kind.key, body: kind.body, rank: ri,
      name: rank.label + kind.name,
      hp: Math.round(kind.hp * rank.hp),
      hue: kind.hue, accent: kind.accent,
      // rank rotates the cycle so timing knowledge does not transfer whole
      cycle: kind.cycle.map((_, i) => kind.cycle[(i + ri) % kind.cycle.length]),
      dmgBonus: rank.dmg,
    });
  });
});
export const FOE_COUNT = FOES.length; // 48

export function foeDef(kindKey, rank) {
  return FOES.find((f) => f.kind === kindKey && f.rank === rank);
}

// Encounter tables per act: pairs and singles the map can deal. Act II opens
// with the scorpion + djinn pairing the whole bury lesson is built around:
// a stinger you must answer and a storm that buries your hand for you.
export const ENCOUNTERS = {
  1: [
    ['scorpion'], ['scarab', 'imp'], ['jackal'], ['serpent', 'moth'],
    ['crab'], ['hyena', 'hyena'], ['vulture'], ['imp', 'imp'],
  ],
  2: [
    ['scorpion', 'djinn'], ['golem'], ['serpent', 'oracle'], ['lancer', 'scarab'],
    ['sphinx'], ['wraith', 'moth'], ['jackal', 'hyena'], ['tortoise', 'imp'],
  ],
  3: [
    ['golem', 'wraith'], ['sphinx', 'oracle'], ['lancer', 'lancer'], ['djinn', 'djinn'],
    ['scorpion', 'serpent'], ['tortoise', 'crab'], ['vulture', 'jackal'], ['oracle', 'moth'],
  ],
};
export const ELITE_ENCOUNTERS = {
  1: [['golem'], ['sphinx'], ['scorpion', 'scorpion']],
  2: [['golem', 'imp'], ['sphinx', 'moth'], ['lancer', 'jackal']],
  3: [['golem', 'djinn'], ['sphinx', 'oracle'], ['scorpion', 'wraith']],
};

// Rank dealt by act and node flavour: act I mostly Dune with Glass elites,
// act III mostly Gilded. Elites always step one rank up.
export function rankFor(act, elite, rng) {
  let rank = rng.weighted(act === 1 ? [[0, 8], [1, 2]]
    : act === 2 ? [[0, 3], [1, 5], [2, 2]]
    : [[1, 4], [2, 6]]);
  if (elite) rank = Math.min(2, rank + 1);
  return rank;
}

// 9 bosses, 3 per act. Phase II at half health swaps the intent cycle and
// adds strength; the painter reads `phase` to change the silhouette.
export const BOSSES = [
  { key: 'buried-king', name: 'The Buried King', body: 'golem', act: 1, hp: 150, hue: '#b7950b', accent: '#c0392b',
    cycle1: [['A', 12, 'SCEPTRE'], ['B', 14, 'TOMB WALL'], ['A', 16, 'DECREE']],
    cycle2: [['A', 16, 'WRATH'], ['S', 0, 'SANDSTORM'], ['A', 20, 'EXECUTE']] },
  { key: 'glass-queen', name: 'The Glass Queen', body: 'serpent', act: 1, hp: 140, hue: '#aed6f1', accent: '#6c3483',
    cycle1: [['A', 11, 'SHARD'], ['W', 0, 'GLARE'], ['A', 15, 'FANGS']],
    cycle2: [['A', 15, 'SHATTER'], ['A', 15, 'SHATTER'], ['U', 3, 'REFRACT']] },
  { key: 'first-scorpion', name: 'First Scorpion', body: 'scorpion', act: 1, hp: 160, hue: '#922b21', accent: '#f39c12',
    cycle1: [['A', 13, 'STING'], ['A', 13, 'STING'], ['B', 16, 'BURROW']],
    cycle2: [['A', 18, 'DEATHSTING'], ['S', 0, 'DUST DEVIL'], ['A', 18, 'DEATHSTING']] },
  { key: 'oasis-thief', name: 'Thief of the Oasis', body: 'djinn', act: 2, hp: 210, hue: '#148f7a', accent: '#f1c40f',
    cycle1: [['S', 0, 'SANDSTORM'], ['A', 14, 'GUST'], ['H', 16, 'DRINK DEEP']],
    cycle2: [['A', 19, 'CYCLONE'], ['S', 0, 'SANDSTORM'], ['A', 19, 'CYCLONE']] },
  { key: 'salt-colossus', name: 'The Salt Colossus', body: 'golem', act: 2, hp: 260, hue: '#9fb6bd', accent: '#2e86c1',
    cycle1: [['B', 20, 'HARDEN'], ['A', 18, 'SLAM'], ['A', 12, 'SWEEP']],
    cycle2: [['A', 22, 'COLLAPSE'], ['B', 20, 'HARDEN'], ['A', 22, 'COLLAPSE']] },
  { key: 'mirage-twins', name: 'The Mirage Twin', body: 'wraith', act: 2, hp: 200, hue: '#7d3c98', accent: '#fdebd0',
    cycle1: [['W', 0, 'DOUBLE'], ['A', 15, 'MIRROR CUT'], ['S', 0, 'MIRAGE']],
    cycle2: [['A', 18, 'MIRROR CUT'], ['A', 18, 'MIRROR CUT'], ['U', 3, 'BOTH REAL']] },
  { key: 'sun-eater', name: 'The Sun-Eater', body: 'bird', act: 3, hp: 300, hue: '#e67e22', accent: '#922b21',
    cycle1: [['A', 18, 'TALON'], ['U', 3, 'ECLIPSE'], ['A', 24, 'PLUNGE']],
    cycle2: [['A', 26, 'DEVOUR'], ['S', 0, 'ASH STORM'], ['A', 26, 'DEVOUR']] },
  { key: 'deep-buried', name: 'What Was Buried Deepest', body: 'sphinx', act: 3, hp: 330, hue: '#4d5656', accent: '#d4a017',
    cycle1: [['A', 20, 'PAW'], ['W', 0, 'THE RIDDLE'], ['B', 24, 'STONE']],
    cycle2: [['A', 28, 'ANSWER'], ['A', 20, 'PAW'], ['S', 0, 'EXHUME ALL']] },
  { key: 'gilded-death', name: 'Gilded Death', body: 'jackal', act: 3, hp: 290, hue: '#d4a017', accent: '#1b2631',
    cycle1: [['A', 19, 'SLASH'], ['A', 19, 'SLASH'], ['U', 3, 'GILDING']],
    cycle2: [['A', 30, 'FINAL CUT'], ['B', 18, 'VAULT'], ['A', 24, 'SLASH']] },
];
export const BOSS_COUNT = BOSSES.length; // 9

export function bossesForAct(act) {
  return BOSSES.filter((b) => b.act === act);
}

// Human-readable intent summary for the map's boss panel and help text.
export function describeCycle(cycle) {
  return cycle.map(([type, amt, label]) =>
    type === 'A' ? `${label} ${amt}` : label).join(' → ');
}
export function bossPanel(act, bossKey) {
  const boss = BOSSES.find((b) => b.key === bossKey) || bossesForAct(act)[0];
  return {
    name: boss.name, hp: boss.hp, body: boss.body,
    hue: boss.hue, accent: boss.accent,
    phase1: describeCycle(boss.cycle1),
    phase2: describeCycle(boss.cycle2),
  };
}
// Threat rating used to tint map nodes: total cycle damage per turn.
export function foeThreat(def) {
  const cycle = def.cycle || def.cycle1;
  const dmg = cycle.reduce((sum, [type, amt]) => sum + (type === 'A' ? amt : 0), 0);
  return Math.round((dmg / cycle.length) * 10) / 10;
}

// Intent resolution: the badge the player reads is computed here, once,
// and the engine executes exactly this object at end of turn.
const INTENT_META = {
  A: { icon: 'sword', color: '#c0392b' },
  B: { icon: 'shield', color: '#2471a3' },
  U: { icon: 'arrow-up', color: '#7d6608' },
  S: { icon: 'storm', color: '#935116' },
  W: { icon: 'eye', color: '#6c3483' },
  H: { icon: 'heart', color: '#1e8449' },
};
export function makeFoe(def, slot, act, boss = null) {
  const hpScale = boss ? 1 : 1 + (act - 1) * 0.22;
  const maxHp = Math.round(def.hp * hpScale);
  return {
    def, boss, name: def.name, body: def.body, hue: def.hue, accent: def.accent,
    hp: maxHp, maxHp, block: 0, poison: 0, vuln: 0, strength: 0,
    intentIdx: 0, phase: 1, slot, flash: 0, dead: false,
  };
}
export function foeIntent(foe) {
  const cycle = foe.boss
    ? (foe.phase === 2 ? foe.boss.cycle2 : foe.boss.cycle1)
    : foe.def.cycle;
  const [type, amt, label] = cycle[foe.intentIdx % cycle.length];
  let amount = amt;
  if (type === 'A') amount += (foe.def.dmgBonus || 0) + foe.strength;
  if (type === 'U') amount = amt;
  return { type, amount, label, ...INTENT_META[type] };
}
