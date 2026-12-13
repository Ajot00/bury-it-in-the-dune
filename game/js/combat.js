// combat.js — the bury/exhume engine. Hand of 5, energy 3, honest intents,
// three burial pits where cards age depth I -> II -> III (gilded, x3), a
// heat dial that rises every turn, and block that decays by half instead of
// vanishing (the dune wall stands, thinner). Charm hooks fire generically.
import { G, runRng, commitRng, logLine, floater, burst, banner, ownedCharms, persist } from './state.js';
import { CARDS, cardValues } from './cards-data.js';
import { ENCOUNTERS, ELITE_ENCOUNTERS, foeDef, rankFor, BOSSES, foeIntent, makeFoe } from './foes-data.js';
import { sfx } from './audio.js';
// Stage geometry shared with the renderer so damage numbers land on bodies.
export const STAGE = {
  hero: { x: 44, y: 214, w: 224, h: 292 },
  pits: [
    { x: 292, y: 356, w: 124, h: 142 },
    { x: 428, y: 356, w: 124, h: 142 },
    { x: 564, y: 356, w: 124, h: 142 },
  ],
  foeSlots: [
    { x: 706, y: 214, w: 248, h: 284 },
    { x: 968, y: 214, w: 248, h: 284 },
  ],
  bossSlot: { x: 806, y: 120, w: 440, h: 378 },
};
export function incomingDamage() {
  if (!G.combat) return 0;
  return G.combat.foes.filter((f) => !f.dead)
    .reduce((sum, f) => {
      const intent = foeIntent(f);
      return sum + (intent.type === 'A' ? intent.amount : 0);
    }, 0);
}
export function startCombat(node) {
  const run = G.run;
  const rng = runRng();
  let foes = [];
  if (node.type === 'boss') {
    const boss = BOSSES.find((b) => b.key === run.map.bossKey);
    foes = [makeFoe(boss, STAGE.bossSlot, run.act, boss)];
    banner(boss.name.toUpperCase(), 'Bury deep. Exhume gilded.');
    sfx.phase();
  } else {
    const table = node.type === 'elite' ? ELITE_ENCOUNTERS[run.act] : ENCOUNTERS[run.act];
    const kinds = node.row === 0 ? table[0] : rng.pick(table);
    foes = kinds.map((kind, i) => {
      const rank = node.row === 0 ? 0 : rankFor(run.act, node.type === 'elite', rng);
      return makeFoe(foeDef(kind, rank), STAGE.foeSlots[i], run.act);
    });
    if (node.type === 'elite') banner('ELITE', foes.map((f) => f.name).join(' + '));
  }
  const draw = rng.shuffle(run.deck.map((inst) => ({ ...inst })));
  G.combat = {
    nodeType: node.type, nodeRow: node.row, foes,
    hand: [], draw, discard: [], exhaust: [],
    pits: [null, null, null],
    energy: 3, maxEnergy: 3, block: 0, heat: 0, turn: 0,
    buriedThisTurn: false, drawPenalty: 0, over: false, won: false,
    exhumeAnim: null, playAnim: null, foeAnim: null, rewarded: false,
  };
  G.selectedCard = -1;
  G.selectedFoe = 0;
  commitRng(rng);
  fireHook('onCombatStart');
  startTurn(true);
  G.screen = 'combat';
  logLine(`Combat: ${foes.map((f) => f.name).join(' + ')}`);
}
function drawCards(n) {
  const c = G.combat;
  const rng = runRng();
  for (let i = 0; i < n && c.hand.length < 8; i++) {
    if (!c.draw.length) {
      if (!c.discard.length) break;
      c.draw = rng.shuffle(c.discard);
      c.discard = [];
    }
    const inHand = new Set(c.hand.map((inst) => CARDS[inst.defId].name));
    let idx = c.draw.findIndex((inst) => !inHand.has(CARDS[inst.defId].name));
    if (idx < 0) idx = 0;
    c.hand.push(c.draw.splice(idx, 1)[0]);
  }
  commitRng(rng);
}
function startTurn(first = false) {
  const c = G.combat;
  c.turn += 1;
  c.energy = c.maxEnergy;
  c.buriedThisTurn = false;
  if (!first) {
    c.block = Math.ceil(c.block / 2); // the dune wall stands, thinner
    c.heat = Math.min(9, c.heat + 1);
    if (c.heat >= 9) {
      damagePlayer(4, true);
      c.heat = 5;
      floater(STAGE.hero.x + 116, STAGE.hero.y + 40, 'HEAT -4', '#e67e22', 44);
    }
    c.pits.forEach((pit) => {
      if (pit && pit.depth < 3) {
        pit.depth += 1;
        if (pit.depth === 3) fireHook('onDepth3');
      }
    });
    for (const foe of c.foes) {
      if (foe.dead) continue;
      if (foe.poison > 0) {
        hurtFoe(foe, foe.poison, '#6c3483', true);
        foe.poison -= 1;
      }
      if (foe.vuln > 0) foe.vuln -= 1;
    }
    if (checkEnd()) return;
  }
  const retained = c.hand.filter((inst) => CARDS[inst.defId].retain);
  c.hand = retained;
  let toDraw = Math.max(1, 5 - retained.length - c.drawPenalty);
  c.drawPenalty = 0;
  drawCards(toDraw);
  fireHook('onDraw');
  fireHook('onTurnStart');
  G.selectedCard = -1;
  if (!first) sfx.turn();
}
export function hookAmount(hook) {
  return ownedCharms().filter((ch) => ch.hook === hook)
    .reduce((sum, ch) => sum + ch.amount, 0);
}
export function fireHook(hook, ctx = {}) {
  const c = G.combat;
  for (const charm of ownedCharms()) {
    if (charm.hook !== hook) continue;
    const n = charm.amount;
    switch (charm.template) {
      case 'spade': if (c) c.block += n; break;
      case 'bell':
        if (c) for (const foe of c.foes) if (!foe.dead) hurtFoe(foe, n, '#d4a017');
        break;
      case 'sun': if (c) c.block += n * c.pits.filter(Boolean).length; break;
      case 'flask': if (c) c.block += n; break;
      case 'fang': healPlayer(n); break;
      case 'eye': if (c && c.turn >= 1 && !ctx.eyeDone) { drawCards(n); ctx.eyeDone = true; } break;
      case 'heart': if (c) c.block += n; break;
      case 'coin': G.run.gold += n; break;
      case 'flame':
        if (c && c.heat >= 5) for (const foe of c.foes) if (!foe.dead) hurtFoe(foe, n, '#e67e22');
        break;
      case 'star': healPlayer(n); break;
      default: break; // moon/key resolve outside combat via hookAmount
    }
  }
  if (c) checkEnd();
}
export function healPlayer(n) {
  const run = G.run;
  const before = run.hp;
  run.hp = Math.min(run.maxHp, run.hp + n);
  if (run.hp > before) {
    floater(STAGE.hero.x + 116, STAGE.hero.y + 30, `+${run.hp - before}`, '#1e8449', 48);
  }
}
export function damagePlayer(amount, ignoreBlock = false) {
  const c = G.combat;
  let dmg = amount;
  if (c && !ignoreBlock && c.block > 0) {
    const absorbed = Math.min(c.block, dmg);
    c.block -= absorbed;
    dmg -= absorbed;
    if (absorbed > 0) sfx.block();
  }
  if (dmg > 0) {
    G.run.hp -= dmg;
    floater(STAGE.hero.x + 116, STAGE.hero.y + 60, `-${dmg}`, '#c0392b', 56);
    burst(STAGE.hero.x + 116, STAGE.hero.y + 150, '#c0392b', 14);
    sfx.hurt();
    fireHook('onDamageTaken');
  }
  if (G.run.hp <= 0) { G.run.hp = 0; if (c) { c.over = true; c.won = false; } }
  persist();
  return dmg;
}
function hurtFoe(foe, amount, color = '#c0392b', isPoison = false) {
  if (foe.dead || amount <= 0) return 0;
  let dmg = amount;
  if (!isPoison && foe.vuln > 0) dmg = Math.floor(dmg * 1.5);
  if (!isPoison && foe.block > 0) {
    const absorbed = Math.min(foe.block, dmg);
    foe.block -= absorbed;
    dmg -= absorbed;
  }
  foe.hp -= dmg;
  foe.flash = 1;
  const cx = foe.slot.x + foe.slot.w / 2;
  floater(cx, foe.slot.y + (foe.boss ? 96 : 70), `-${dmg}`, color,
    dmg >= 20 ? 88 : dmg >= 12 ? 74 : 60, dmg >= 12 ? 2.1 : 1.6);
  burst(cx, foe.slot.y + foe.slot.h * 0.45, foe.hue, 16);
  if (foe.boss && foe.phase === 1 && foe.hp <= foe.maxHp / 2 && foe.hp > 0) {
    foe.phase = 2;
    foe.strength += 2;
    foe.intentIdx = 0;
    banner('PHASE II', `${foe.name} changes its rhythm`);
    sfx.phase();
  }
  if (foe.hp <= 0 && !foe.dead) {
    foe.hp = 0;
    foe.dead = true;
    G.run.kills += 1;
    burst(cx, foe.slot.y + foe.slot.h * 0.5, '#d4a017', 34, 320);
    logLine(`${foe.name} falls.`);
    fireHook('onKill');
  }
  return dmg;
}
function applyCardValues(inst, depth, targetIdx) {
  const c = G.combat;
  const def = CARDS[inst.defId];
  const v = cardValues(def, { up: inst.up, depth });
  const alive = c.foes.filter((f) => !f.dead);
  let target = c.foes[targetIdx];
  if (!target || target.dead) target = alive[0];
  if (v.dmg) {
    const targets = v.aoe ? alive : (target ? [target] : []);
    for (const foe of targets) {
      for (let h = 0; h < v.hits; h++) hurtFoe(foe, v.dmg);
    }
    sfx.hit(v.dmg * v.hits >= 14);
  }
  if (v.poison && target) target.poison += v.poison;
  if (v.vuln && target) target.vuln += v.vuln;
  if (v.block) { c.block += v.block; sfx.block(); }
  if (v.heal) { healPlayer(v.heal); sfx.heal(); }
  if (v.heat) {
    c.heat = Math.min(9, c.heat + v.heat);
    if (c.heat >= 5) fireHook('onHeat');
  }
  if (v.draw) drawCards(v.draw);
  return v;
}
export function canPlay(idx) {
  const c = G.combat;
  if (!c || c.over || idx < 0 || idx >= c.hand.length) return false;
  return CARDS[c.hand[idx].defId].cost <= c.energy;
}
export function playCard(idx) {
  const c = G.combat;
  if (!canPlay(idx)) return false;
  const inst = c.hand.splice(idx, 1)[0];
  const def = CARDS[inst.defId];
  c.energy -= def.cost;
  c.playAnim = { inst, t: 0 };
  sfx.play();
  applyCardValues(inst, 1, G.selectedFoe);
  if (def.exhaust) c.exhaust.push(inst); else c.discard.push(inst);
  G.selectedCard = -1;
  logLine(`Played ${def.name}${inst.up ? '+' : ''}.`);
  checkEnd();
  return true;
}
export function canBury(idx) {
  const c = G.combat;
  return !!c && !c.over && !c.buriedThisTurn && c.energy >= 1 &&
    idx >= 0 && idx < c.hand.length && c.pits.some((p) => !p);
}
export function buryCard(idx) {
  const c = G.combat;
  if (!canBury(idx)) return false;
  const pitIdx = c.pits.findIndex((p) => !p);
  const inst = c.hand.splice(idx, 1)[0];
  c.energy -= 1;
  c.buriedThisTurn = true;
  c.heat = Math.max(0, c.heat - 1);
  c.pits[pitIdx] = { inst, depth: 1 };
  G.run.buried += 1;
  sfx.bury();
  burst(STAGE.pits[pitIdx].x + 59, STAGE.pits[pitIdx].y + 60, '#d9a441', 20, 160);
  fireHook('onBury');
  G.selectedCard = -1;
  logLine(`Buried ${CARDS[inst.defId].name} at depth I.`);
  persist();
  return true;
}
export function exhumePit(pitIdx) {
  const c = G.combat;
  if (!c || c.over) return false;
  const pit = c.pits[pitIdx];
  if (!pit) return false;
  c.pits[pitIdx] = null;
  const { inst, depth } = pit;
  c.exhumeAnim = { inst: { ...inst }, depth, pitIdx, t: 0 };
  G.run.exhumed += 1;
  sfx.exhume(depth);
  burst(STAGE.pits[pitIdx].x + 59, STAGE.pits[pitIdx].y + 50, '#f1c40f', 30, 280);
  applyCardValues(inst, depth, G.selectedFoe);
  if (depth >= 3 && !inst.up) {
    inst.up = true;
    const deckInst = G.run.deck.find((d) => d.uid === inst.uid);
    if (deckInst) deckInst.up = true;
  }
  fireHook('onExhume');
  if (CARDS[inst.defId].exhaust) c.exhaust.push(inst); else c.discard.push(inst);
  logLine(`Exhumed ${CARDS[inst.defId].name} at depth ${depth} (x${depth}).`);
  persist();
  checkEnd();
  return true;
}
function foeAct(foe) {
  const c = G.combat;
  const intent = foeIntent(foe);
  foe.block = 0; // last turn's guard expires as it acts
  const cx = foe.slot.x + foe.slot.w / 2;
  switch (intent.type) {
    case 'A':
      c.foeAnim = { foe, t: 0 };
      damagePlayer(intent.amount);
      sfx.hit(intent.amount >= 14);
      break;
    case 'B':
      foe.block += intent.amount;
      floater(cx, foe.slot.y + 60, `BLOCK ${intent.amount}`, '#2471a3', 40);
      break;
    case 'U':
      foe.strength += intent.amount;
      floater(cx, foe.slot.y + 60, `STR +${intent.amount}`, '#7d6608', 44);
      break;
    case 'H':
      foe.hp = Math.min(foe.maxHp, foe.hp + intent.amount);
      floater(cx, foe.slot.y + 60, `+${intent.amount}`, '#1e8449', 48);
      break;
    case 'W':
      c.drawPenalty += 1;
      floater(STAGE.hero.x + 116, STAGE.hero.y + 50, 'WEAKENED', '#6c3483', 40);
      break;
    case 'S': {
      sfx.storm();
      const pitIdx = c.pits.findIndex((p) => !p);
      if (c.hand.length && pitIdx >= 0) {
        const rng = runRng();
        const idx = rng.int(0, c.hand.length - 1);
        commitRng(rng);
        const inst = c.hand.splice(idx, 1)[0];
        c.pits[pitIdx] = { inst, depth: 1 };
        G.run.buried += 1;
        banner('SANDSTORM', `${CARDS[inst.defId].name} buried by the storm`);
        burst(STAGE.pits[pitIdx].x + 59, STAGE.pits[pitIdx].y + 60, '#d9a441', 26, 240);
      } else if (c.hand.length) {
        const inst = c.hand.splice(0, 1)[0];
        c.discard.push(inst);
        banner('SANDSTORM', `${CARDS[inst.defId].name} torn away`);
      }
      break;
    }
    default: break;
  }
  foe.intentIdx += 1;
}
export function endTurn() {
  const c = G.combat;
  if (!c || c.over) return;
  const retained = c.hand.filter((inst) => CARDS[inst.defId].retain);
  c.discard.push(...c.hand.filter((inst) => !CARDS[inst.defId].retain));
  c.hand = retained;
  G.selectedCard = -1;
  for (const foe of c.foes) {
    if (foe.dead) continue;
    foeAct(foe);
    if (G.run.hp <= 0) break;
  }
  if (checkEnd()) return;
  startTurn();
}
export function checkEnd() {
  const c = G.combat;
  if (!c || c.over) return !!c?.over;
  if (G.run.hp <= 0) {
    c.over = true; c.won = false;
    sfx.lose();
    return true;
  }
  if (c.foes.every((f) => f.dead)) {
    c.over = true; c.won = true;
    if (!c.rewarded) {
      c.rewarded = true;
      fireHook('onCombatEnd');
    }
    sfx.win();
    return true;
  }
  return false;
}
export function planning() {
  const incoming = incomingDamage();
  const block = G.combat ? G.combat.block : 0;
  return { incoming, block, net: Math.max(0, incoming - block) };
}
