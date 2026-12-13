// charms-data.js — 72 charms: 12 hook templates x 6 materials.
// A charm is pure data {hook, amount}; the combat engine fires hooks
// generically (see fireHook in combat.js), so every one of the 72 really
// does what its text says. Materials scale the amount and set the icon tint.

export const CHARM_MATERIALS = [
  { key: 'bone',    label: 'Bone',    scale: 1, color: '#f5f0e1' },
  { key: 'clay',    label: 'Clay',    scale: 1, color: '#cb7a4a' },
  { key: 'glass',   label: 'Glass',   scale: 2, color: '#aed6f1' },
  { key: 'salt',    label: 'Salt',    scale: 2, color: '#ffffff' },
  { key: 'turq',    label: 'Turquoise', scale: 3, color: '#1abc9c' },
  { key: 'gold',    label: 'Gilded',  scale: 4, color: '#d4a017' },
];

// hook: when the engine fires it. base: amount for scale-1 materials.
// text(amount) renders the honest description shown in the charm tray.
export const CHARM_TEMPLATES = [
  { key: 'spade', icon: 'spade', noun: 'Spade', hook: 'onBury', base: 2,
    text: (n) => `Burying a card gains ${n} Block.` },
  { key: 'bell', icon: 'bell', noun: 'Bell', hook: 'onExhume', base: 3,
    text: (n) => `Exhuming deals ${n} extra damage to ALL foes.` },
  { key: 'sun', icon: 'sun', noun: 'Sun Disc', hook: 'onTurnStart', base: 1,
    text: (n) => `At turn start, gain ${n} Block per buried card.` },
  { key: 'flask', icon: 'flask', noun: 'Flask', hook: 'onCombatStart', base: 6,
    text: (n) => `Start each combat with ${n} Block.` },
  { key: 'fang', icon: 'fang', noun: 'Fang', hook: 'onKill', base: 3,
    text: (n) => `Killing a foe heals ${n}.` },
  { key: 'eye', icon: 'eye', noun: 'Eye', hook: 'onDraw', base: 1,
    text: (n) => `First draw each turn: +${n} card.` },
  { key: 'heart', icon: 'heart', noun: 'Heart', hook: 'onDamageTaken', base: 2,
    text: (n) => `When hurt, gain ${n} Block.` },
  { key: 'coin', icon: 'coin', noun: 'Coin', hook: 'onCombatEnd', base: 8,
    text: (n) => `Win a combat: +${n} gold.` },
  { key: 'flame', icon: 'flame', noun: 'Ember', hook: 'onHeat', base: 2,
    text: (n) => `Heat reaching 5+ deals ${n} to ALL foes.` },
  { key: 'moon', icon: 'moon', noun: 'Moon', hook: 'onRest', base: 6,
    text: (n) => `Resting heals ${n} extra.` },
  { key: 'key', icon: 'key', noun: 'Key', hook: 'onDraft', base: 5,
    text: (n) => `Skipping a draft gains ${n} gold.` },
  { key: 'star', icon: 'star', noun: 'Star', hook: 'onDepth3', base: 4,
    text: (n) => `A card reaching depth III heals ${n}.` },
];

export const CHARMS = [];
CHARM_TEMPLATES.forEach((tpl, ti) => {
  CHARM_MATERIALS.forEach((mat, mi) => {
    const amount = tpl.base * mat.scale;
    CHARMS.push({
      id: ti * 6 + mi,
      name: `${mat.label} ${tpl.noun}`,
      icon: tpl.icon, hook: tpl.hook, amount,
      color: mat.color, material: mat.key, template: tpl.key,
      text: tpl.text(amount),
    });
  });
});
export const CHARM_COUNT = CHARMS.length; // 72

// The nomad starts with two charms: a spade that rewards the first bury and
// a flask that softens the first hit. Elites and bosses add more.
export const STARTER_CHARMS = ['Bone Spade', 'Clay Flask'];

export function charmByName(name) {
  return CHARMS.find((c) => c.name === name);
}

// Offer a charm the player does not own yet, biased to stronger materials in
// later acts. Returns null only if the whole tray is somehow complete.
export function rollCharm(rng, act, ownedIds) {
  const owned = new Set(ownedIds);
  for (let tries = 0; tries < 80; tries++) {
    const matIdx = rng.weighted(act === 1
      ? [[0, 4], [1, 4], [2, 2], [3, 1]]
      : act === 2 ? [[1, 3], [2, 4], [3, 3], [4, 1]]
      : [[2, 3], [3, 3], [4, 3], [5, 1]]);
    const tplIdx = rng.int(0, CHARM_TEMPLATES.length - 1);
    const charm = CHARMS[tplIdx * 6 + matIdx];
    if (!owned.has(charm.id)) return charm;
  }
  return CHARMS.find((c) => !owned.has(c.id)) || null;
}

export function charmPrice(charm) {
  const matIdx = CHARM_MATERIALS.findIndex((m) => m.key === charm.material);
  return 60 + matIdx * 35;
}

// Tray grouping for the map screen: charms listed by hook family so the
// player can read their build at a glance.
export const HOOK_LABELS = {
  onBury: 'When you bury', onExhume: 'When you exhume',
  onTurnStart: 'Each turn', onCombatStart: 'Combat start',
  onKill: 'On a kill', onDraw: 'Drawing', onDamageTaken: 'When hurt',
  onCombatEnd: 'Winning', onHeat: 'Heat', onRest: 'Resting',
  onDraft: 'Drafting', onDepth3: 'Depth III',
};
export function groupCharms(ownedIds) {
  const groups = new Map();
  for (const id of ownedIds) {
    const charm = CHARMS[id];
    if (!groups.has(charm.hook)) groups.set(charm.hook, []);
    groups.get(charm.hook).push(charm);
  }
  return [...groups.entries()].map(([hook, charms]) => ({
    hook, label: HOOK_LABELS[hook] || hook, charms,
  }));
}
// Total strength of one hook across the tray, for planning displays.
export function hookTotal(ownedIds, hook) {
  return ownedIds.map((id) => CHARMS[id])
    .filter((c) => c.hook === hook)
    .reduce((sum, c) => sum + c.amount, 0);
}
// Rarity read for shop pricing colour: material index 0..5.
export function charmTier(charm) {
  return CHARM_MATERIALS.findIndex((m) => m.key === charm.material);
}

// Draft/shop presentation: one-line build summary for the tray tooltip and
// the summary screen, e.g. "bury x2 · exhume x1 · heat x1".
export function charmBuildSummary(ownedIds) {
  const counts = {};
  for (const id of ownedIds) {
    const hook = CHARMS[id].hook;
    counts[hook] = (counts[hook] || 0) + 1;
  }
  return Object.entries(counts)
    .map(([hook, n]) => `${(HOOK_LABELS[hook] || hook).toLowerCase()} x${n}`)
    .join(' · ');
}
// Every template/material pair exists exactly once; used by tests and the
// README count reconciliation.
export function charmMatrixComplete() {
  if (CHARMS.length !== CHARM_TEMPLATES.length * CHARM_MATERIALS.length) return false;
  const seen = new Set(CHARMS.map((c) => `${c.template}:${c.material}`));
  return seen.size === CHARMS.length;
}

// Flavour line per template, shown under the charm name in the shop so a
// purchase reads as an object, not just a number.
export const CHARM_FLAVOR = {
  spade: 'It digs where you point, then waits.',
  bell: 'Rings once for everything coming up.',
  sun: 'Warm at noon, honest at dusk.',
  flask: 'First sip is always free.',
  fang: 'The scorpion approved this message.',
  eye: 'It has seen your next hand.',
  heart: 'Beats slower underground.',
  coin: 'Spends itself, then returns.',
  flame: 'A coal that remembers the fire.',
  moon: 'Rest is a kind of burial.',
  key: 'Opens the door you decline.',
  star: 'Fell here. Stayed gilded.',
};
export function charmFlavor(charm) {
  return CHARM_FLAVOR[charm.template] || '';
}
