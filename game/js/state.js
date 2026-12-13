// state.js — run state, the 51-room map (3 acts x 17 nodes), rewards, event
// effects, and save/resume. G is the single mutable game object every module
// reads; renderers never mutate it, actions in main.js/combat.js do.

import { makeRng, saveRun, loadRun, clearRun, loadMeta, saveMeta } from './rng.js';
import { CARDS, STARTER_NAMES, cardByName, makeInstance, setUidFloor, draftOffers, shopStock } from './cards-data.js';
import { STARTER_CHARMS, charmByName, rollCharm, CHARMS } from './charms-data.js';
import { rollEvent } from './events-data.js';
import { bossesForAct } from './foes-data.js';

export const G = {
  screen: 'title',        // title | map | combat | draft | shop | rest | event | treasure | summary
  run: null,
  combat: null,
  draft: null, shop: null, event: null, treasure: null,
  selectedCard: -1,       // index into combat hand
  selectedFoe: 0,
  regions: [],            // click targets rebuilt every frame
  floaters: [],           // damage numbers / banners {x,y,text,color,t,life,size}
  particles: [],
  banner: null,           // {text, sub, t}
  log: [],
  meta: loadMeta(),
  seedInput: 20261213,
  time: 0,
  summary: null,
  helpOpen: false,
};

export function logLine(s) {
  G.log.push(s);
  if (G.log.length > 40) G.log.shift();
}

export function banner(text, sub = '') {
  G.banner = { text, sub, t: 0 };
}

export function floater(x, y, text, color = '#c0392b', size = 56, life = 1.5) {
  G.floaters.push({ x, y, text, color, size, t: 0, life });
}

export function burst(x, y, color, n = 18, speed = 220) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2;
    const v = speed * (0.3 + Math.random() * 0.9);
    G.particles.push({
      x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 90,
      t: 0, life: 0.55 + Math.random() * 0.5, color,
      r: 2.5 + Math.random() * 4.5,
    });
  }
}

// ---- map generation -------------------------------------------------------
// 17 nodes per act in 8 rows. Edges connect each node to 1-2 nodes in the
// next row; the generator repairs orphans so every node is reachable and
// every path can reach the boss. Types guarantee one elite, shop, event and
// treasure per act, a rest before the boss, and combat elsewhere.
const ROW_SIZES = [1, 3, 3, 3, 3, 2, 1, 1]; // sums to 17
export const ROOMS_PER_ACT = ROW_SIZES.reduce((a, b) => a + b, 0);
export const TOTAL_ROOMS = ROOMS_PER_ACT * 3; // 51

export function genMap(rng, act) {
  const nodes = [];
  let id = 0;
  ROW_SIZES.forEach((size, row) => {
    for (let col = 0; col < size; col++) {
      nodes.push({ id: id++, row, col, size, type: 'combat', edges: [], done: false });
    }
  });
  const byRow = (r) => nodes.filter((n) => n.row === r);
  for (let r = 0; r < ROW_SIZES.length - 1; r++) {
    const cur = byRow(r), nxt = byRow(r + 1);
    for (const node of cur) {
      const near = nxt.slice().sort((a, b) =>
        Math.abs(a.col / Math.max(1, a.size - 1) - node.col / Math.max(1, node.size - 1)) -
        Math.abs(b.col / Math.max(1, b.size - 1) - node.col / Math.max(1, node.size - 1)));
      node.edges.push(near[0].id);
      if (near[1] && rng.chance(0.28)) node.edges.push(near[1].id);
    }
    // repair: every next-row node needs an incoming edge
    for (const target of nxt) {
      if (!cur.some((n) => n.edges.includes(target.id))) {
        rng.pick(cur).edges.push(target.id);
      }
    }
    for (const node of cur) node.edges = [...new Set(node.edges)];
  }
  // types
  const middle = nodes.filter((n) => n.row >= 1 && n.row <= 5);
  const shuffled = rng.shuffle(middle);
  const forced = ['elite', 'shop', 'event', 'treasure', 'elite', 'event', 'rest'];
  forced.forEach((type, i) => { if (shuffled[i]) shuffled[i].type = type; });
  for (const node of middle) {
    if (node.type === 'combat' && rng.chance(0.18)) {
      node.type = rng.pick(['event', 'shop', 'rest', 'treasure']);
    }
  }
  nodes.find((n) => n.row === 6).type = 'rest';
  nodes.find((n) => n.row === 7).type = 'boss';
  return { act, nodes, current: -1, bossKey: rng.pick(bossesForAct(act)).key };
}

export function availableNodes(run) {
  const { nodes, current } = run.map;
  if (current < 0) return nodes.filter((n) => n.row === 0);
  const cur = nodes[current];
  return cur.edges.map((id) => nodes[id]).filter((n) => !n.done);
}

// ---- run lifecycle --------------------------------------------------------
export function newRun(seed) {
  const rng = makeRng(seed);
  const deck = STARTER_NAMES.map((name) => makeInstance(cardByName(name).id));
  const run = {
    seed, rngState: rng.state,
    act: 1, hp: 82, maxHp: 82, gold: 90,
    deck, charms: STARTER_CHARMS.map((n) => charmByName(n).id),
    map: null, roomsCleared: 0, kills: 0, buried: 0, exhumed: 0,
    seenEvents: [], startedAt: Date.now(),
  };
  run.map = genMap(rng, 1);
  run.rngState = rng.state;
  G.run = run;
  G.meta.runs += 1;
  saveMeta(G.meta);
  persist();
  return run;
}

export function runRng() {
  const rng = makeRng(1);
  rng.state = G.run.rngState;
  return rng;
}
export function commitRng(rng) {
  G.run.rngState = rng.state;
  persist();
}

export function persist() {
  if (!G.run) return;
  saveRun({ run: G.run, screen: G.screen === 'combat' ? 'map' : G.screen });
}

export function resumeRun() {
  const data = loadRun();
  if (!data || !data.run) return false;
  G.run = data.run;
  let maxUid = 0;
  for (const inst of G.run.deck) maxUid = Math.max(maxUid, inst.uid);
  setUidFloor(maxUid + 1);
  G.screen = 'map';
  return true;
}
export function hasSave() {
  const data = loadRun();
  return !!(data && data.run);
}
export function abandonRun() {
  clearRun();
  G.run = null; G.combat = null; G.screen = 'title';
}

// Advance to the next act or finish the run. Returns 'act' | 'win'.
export function completeAct() {
  const run = G.run;
  G.meta.bestAct = Math.max(G.meta.bestAct, run.act);
  G.meta.bestRooms = Math.max(G.meta.bestRooms, run.roomsCleared);
  if (run.act >= 3) {
    G.meta.wins += 1;
    saveMeta(G.meta);
    return 'win';
  }
  run.act += 1;
  run.hp = Math.min(run.maxHp, run.hp + Math.round(run.maxHp * 0.3));
  const rng = runRng();
  run.map = genMap(rng, run.act);
  commitRng(rng);
  saveMeta(G.meta);
  persist();
  return 'act';
}

export function endRun(won) {
  const run = G.run;
  G.summary = {
    won, act: run.act, rooms: run.roomsCleared, kills: run.kills,
    buried: run.buried, exhumed: run.exhumed, deckSize: run.deck.length,
    charms: run.charms.length, seed: run.seed, gold: run.gold,
  };
  G.meta.bestAct = Math.max(G.meta.bestAct, run.act);
  G.meta.bestRooms = Math.max(G.meta.bestRooms, run.roomsCleared);
  saveMeta(G.meta);
  clearRun();
  G.screen = 'summary';
}

// ---- rewards & node payloads ----------------------------------------------
export function makeDraft(nodeType) {
  const rng = runRng();
  const offers = draftOffers(rng, G.run.act, 3, nodeType);
  commitRng(rng);
  G.draft = { offers, nodeType, skipGold: 20,
    gold: nodeType === 'elite' ? 55 : nodeType === 'boss' ? 90 : 28 };
  G.screen = 'draft';
}

export function makeShop() {
  const rng = runRng();
  const stock = shopStock(rng, G.run.act);
  const charm = rollCharm(rng, G.run.act, G.run.charms);
  commitRng(rng);
  G.shop = { stock, charm, charmSold: false, removePrice: 60, removed: false };
  G.screen = 'shop';
}

export function makeEvent() {
  const rng = runRng();
  const ev = rollEvent(rng, G.run.seenEvents);
  commitRng(rng);
  G.run.seenEvents.push(ev.title);
  G.event = { ev, resolved: null };
  G.screen = 'event';
}

export function makeTreasure() {
  const rng = runRng();
  const gold = rng.int(45, 85) + G.run.act * 10;
  const charm = rng.chance(0.45) ? rollCharm(rng, G.run.act, G.run.charms) : null;
  commitRng(rng);
  G.treasure = { gold, charm, taken: false };
  G.screen = 'treasure';
}

// Apply one event choice effect to the run; returns a summary string.
export function applyEventEffect(effect) {
  const run = G.run;
  const rng = runRng();
  const notes = [];
  if (effect.gold) {
    run.gold = Math.max(0, run.gold + effect.gold);
    notes.push(`${effect.gold > 0 ? '+' : ''}${effect.gold} gold`);
  }
  if (effect.maxHp) {
    run.maxHp = Math.max(30, run.maxHp + effect.maxHp);
    run.hp = Math.min(run.hp, run.maxHp);
    notes.push(`${effect.maxHp > 0 ? '+' : ''}${effect.maxHp} max HP`);
  }
  if (effect.hp) {
    run.hp = Math.max(1, Math.min(run.maxHp, run.hp + effect.hp));
    notes.push(`${effect.hp > 0 ? 'healed' : 'lost'} ${Math.abs(effect.hp)} HP`);
  }
  if (effect.card) {
    const def = rng.pick(CARDS);
    run.deck.push(makeInstance(def.id, rng.chance(0.15)));
    notes.push(`gained ${def.name}`);
  }
  if (effect.duplicate && run.deck.length) {
    const src = rng.pick(run.deck);
    run.deck.push(makeInstance(src.defId, src.up));
    notes.push(`duplicated ${CARDS[src.defId].name} (mirage)`);
  }
  const upgrades = (effect.upgrade ? 1 : 0) + (effect.upgrade2 ? 1 : 0);
  for (let i = 0; i < upgrades; i++) {
    const plain = run.deck.filter((c) => !c.up);
    if (plain.length) {
      const target = rng.pick(plain);
      target.up = true;
      notes.push(`upgraded ${CARDS[target.defId].name}+`);
    }
  }
  if (effect.remove && run.deck.length > 6) {
    const idx = rng.int(0, run.deck.length - 1);
    notes.push(`removed ${CARDS[run.deck[idx].defId].name}`);
    run.deck.splice(idx, 1);
  }
  if (effect.charm) {
    const charm = rollCharm(rng, run.act, run.charms);
    if (charm) { run.charms.push(charm.id); notes.push(`gained charm ${charm.name}`); }
  }
  commitRng(rng);
  persist();
  return notes.join(' · ') || 'Nothing happens.';
}

export function gainCharm(charm) {
  if (charm && !G.run.charms.includes(charm.id)) {
    G.run.charms.push(charm.id);
    logLine(`Charm gained: ${charm.name}`);
  }
  persist();
}

export function ownedCharms() {
  return G.run.charms.map((id) => CHARMS[id]);
}
