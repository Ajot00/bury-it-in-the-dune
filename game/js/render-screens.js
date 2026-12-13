// render-screens.js — title, map, draft, shop, rest, event, treasure and
// summary screens. Same poster language as combat: bright sand, huge type,
// counts plate reconciled everywhere (240 cards · 48 foes · 72 charms ·
// 9 bosses · 51 rooms).

import { G, availableNodes, ownedCharms, hasSave } from './state.js';
import { CARDS, TOTAL_CARDS, RARITY_NAMES, riderTag } from './cards-data.js';
import { FOE_COUNT, BOSS_COUNT, bossPanel } from './foes-data.js';
import { CHARM_COUNT, charmPrice } from './charms-data.js';
import { TOTAL_ROOMS } from './state.js';
import { drawBackdrop, drawHero, drawCard, rr, text, textShadow } from './art.js';
import { drawFoe } from './foes-art.js';
import { drawIcon } from './icons.js';
import { drawHud, drawFloaters, W, H } from './render-combat.js';
import { roman, formatSeed, wrapWords, pulse } from './rng.js';
import { isMuted } from './audio.js';

function region(id, x, y, w, h, data = {}) {
  G.regions.push({ id, x, y, w, h, ...data });
}

export function countsLine() {
  return `${TOTAL_CARDS} cards · ${FOE_COUNT} foes · ${CHARM_COUNT} charms · ${BOSS_COUNT} bosses · ${TOTAL_ROOMS} rooms`;
}

function bigButton(ctx, id, x, y, w, h, label, color, data = {}) {
  rr(ctx, x, y, w, h, 18);
  ctx.fillStyle = color; ctx.fill();
  ctx.lineWidth = 5; ctx.strokeStyle = '#fdf6e3'; ctx.stroke();
  text(ctx, label, x + w / 2, y + h / 2 + 2, Math.min(40, h * 0.44), '#ffffff');
  region(id, x, y, w, h, data);
}

function panel(ctx, x, y, w, h, alpha = 0.94) {
  rr(ctx, x, y, w, h, 22);
  ctx.fillStyle = `rgba(253,246,227,${alpha})`; ctx.fill();
  ctx.lineWidth = 5; ctx.strokeStyle = '#b9770e'; ctx.stroke();
}

// ---- title ----------------------------------------------------------------
export function renderTitle(ctx) {
  drawBackdrop(ctx, W, H, 2, G.time);
  drawHero(ctx, 96, 300, 300, 390, G.time);
  // a gilded card rising from a pit, the whole pitch in one image
  ctx.beginPath();
  ctx.ellipse(1058, 618, 150, 42, 0, Math.PI, Math.PI * 2);
  ctx.fillStyle = '#c98a3a'; ctx.fill();
  const demo = { defId: CARDS.find((c) => c.name === 'Kindle the Dune').id, up: true };
  drawCard(ctx, 968, 330, 180, 240, demo, { depth: 3, glow: true, showDepth: true });
  textShadow(ctx, 'x3', 1186, 372, 64, '#f1c40f');
  textShadow(ctx, 'BURY IT', 640, 128, 96, '#ffffff');
  textShadow(ctx, 'IN THE DUNE', 640, 222, 96, '#f1c40f');
  textShadow(ctx, 'every card you bury comes back gilded', 640, 282, 34, '#0b5a4a');
  panel(ctx, 330, 312, 620, 58);
  text(ctx, countsLine(), 640, 342, 30, '#2b1a08');
  bigButton(ctx, 'new-run', 440, 402, 400, 84, 'NEW RUN', '#c0392b');
  if (hasSave()) bigButton(ctx, 'continue', 440, 502, 400, 72, 'CONTINUE RUN', '#148f7a');
  bigButton(ctx, 'help', 440, hasSave() ? 590 : 502, 400, 64, 'HOW TO PLAY', '#2471a3');
  // seed picker
  const seedY = hasSave() ? 678 : 590;
  textShadow(ctx, 'SEED', 500, seedY + 30, 28, '#ffffff');
  bigButton(ctx, 'seed-down', 560, seedY, 56, 60, '-', '#935116');
  panel(ctx, 624, seedY, 190, 60);
  text(ctx, formatSeed(G.seedInput), 719, seedY + 31, 30, '#2b1a08');
  bigButton(ctx, 'seed-up', 822, seedY, 56, 60, '+', '#935116');
  bigButton(ctx, 'mute', 1120, 676, 128, 64, isMuted() ? 'SOUND OFF' : 'SOUND ON', '#566573');
  if (G.meta.runs > 0) {
    textShadow(ctx, `runs ${G.meta.runs} · wins ${G.meta.wins} · best act ${roman(G.meta.bestAct)}`,
      640, 762, 26, '#ffffff');
  }
  if (G.helpOpen) renderHelp(ctx);
}

export function renderHelp(ctx) {
  ctx.fillStyle = 'rgba(27,38,49,0.72)';
  ctx.fillRect(0, 0, W, H);
  panel(ctx, 240, 84, 800, 632);
  text(ctx, 'HOW TO PLAY', 640, 140, 52, '#c0392b');
  const lines = [
    ['BURY', 'Select a card, press BURY (1 energy, once a turn).'],
    ['AGE', 'Buried cards deepen each turn: depth I x1, II x2, III x3 gilded.'],
    ['EXHUME', 'Click a pit to exhume for free. Every number multiplies.'],
    ['GILDED', 'A depth III card stays upgraded (+) for the whole run.'],
    ['BLOCK', 'Unspent block halves instead of vanishing. Plan the net.'],
    ['HEAT', 'Heat rises each turn. Burying vents it. At 9 it burns you.'],
    ['STORM', 'Sandstorm intents bury a random hand card for you.'],
    ['MAP', '51 rooms, 3 acts. Elites and bosses drop charms.'],
    ['KEYS', '1-5 select · Enter play · B bury · Q/W/E exhume · Space end turn'],
  ];
  lines.forEach(([head, body], i) => {
    const y = 206 + i * 52;
    text(ctx, head, 300, y, 30, '#148f7a', 'left');
    text(ctx, body, 452, y, 27, '#2b1a08', 'left');
  });
  bigButton(ctx, 'help-close', 520, 640, 240, 60, 'CLOSE', '#c0392b');
}

// ---- map ------------------------------------------------------------------
const NODE_STYLE = {
  combat: ['sword', '#c0392b', 'FIGHT'],
  elite: ['skull', '#922b21', 'ELITE'],
  shop: ['shop', '#b9770e', 'SHOP'],
  rest: ['tent', '#148f7a', 'REST'],
  event: ['question', '#6c3483', 'EVENT'],
  treasure: ['chest', '#d4a017', 'TREASURE'],
  boss: ['skull', '#1b2631', 'BOSS'],
};

export function nodePos(node) {
  const x0 = 150, x1 = 800;
  const y = 690 - node.row * 72;
  const x = node.size === 1 ? (x0 + x1) / 2
    : x0 + (node.col / (node.size - 1)) * (x1 - x0);
  return { x, y };
}

export function renderMap(ctx) {
  const run = G.run;
  drawBackdrop(ctx, W, H, run.act, G.time);
  drawHud(ctx);
  textShadow(ctx, `ACT ${roman(run.act)}`, 210, 96, 54, '#ffffff');
  panel(ctx, 92, 132, 236, 52, 0.9);
  text(ctx, `ROOMS ${run.roomsCleared}/${TOTAL_ROOMS}`, 210, 159, 29, '#0b5a4a');
  const avail = new Set(availableNodes(run).map((n) => n.id));
  // The road ahead: one real route from where you stand to the boss,
  // following actual edges (centre-leaning at each fork), lit gold and
  // thick. Every other path stays thin and dim, so the map breathes.
  const road = new Set();
  {
    let cur = run.map.current >= 0 ? run.map.nodes[run.map.current]
      : [...avail].map((id) => run.map.nodes[id])[0];
    const seen = new Set();
    while (cur && cur.type !== 'boss' && !seen.has(cur.id)) {
      seen.add(cur.id);
      const nexts = cur.edges.map((id) => run.map.nodes[id]).filter((n) => !n.done);
      if (!nexts.length) break;
      const next = nexts.slice().sort((a, b) =>
        Math.abs(nodePos(a).x - 480) - Math.abs(nodePos(b).x - 480))[0];
      road.add(`${cur.id}>${next.id}`);
      cur = next;
    }
  }
  for (const node of run.map.nodes) {
    const from = nodePos(node);
    for (const edgeId of node.edges) {
      const to = nodePos(run.map.nodes[edgeId]);
      const lit = node.done && run.map.nodes[edgeId].done;
      const open = road.has(`${node.id}>${edgeId}`);
      ctx.beginPath();
      ctx.moveTo(from.x, from.y);
      ctx.quadraticCurveTo((from.x + to.x) / 2, (from.y + to.y) / 2 - 12, to.x, to.y);
      if (lit || open) {
        ctx.lineWidth = 17; ctx.strokeStyle = 'rgba(253,246,227,0.9)'; ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(from.x, from.y);
        ctx.quadraticCurveTo((from.x + to.x) / 2, (from.y + to.y) / 2 - 12, to.x, to.y);
        ctx.lineWidth = 11; ctx.strokeStyle = '#e8a812'; ctx.stroke();
      } else {
        ctx.lineWidth = 9; ctx.strokeStyle = 'rgba(253,246,227,0.55)'; ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(from.x, from.y);
        ctx.quadraticCurveTo((from.x + to.x) / 2, (from.y + to.y) / 2 - 12, to.x, to.y);
        ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(122,74,22,0.55)'; ctx.stroke();
      }
    }
  }
  // nodes
  for (const node of run.map.nodes) {
    const { x, y } = nodePos(node);
    const [icon, color, label] = NODE_STYLE[node.type];
    const isAvail = avail.has(node.id);
    const r = node.type === 'boss' ? 40 : node.type === 'elite' ? 36 : 33;
    if (isAvail) {
      ctx.beginPath();
      ctx.arc(x, y, r + 8 + pulse(G.time, 4) * 6, 0, Math.PI * 2);
      ctx.lineWidth = 6; ctx.strokeStyle = '#148f7a'; ctx.stroke();
    }
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = node.done ? '#a9a9a9' : color; ctx.fill();
    ctx.lineWidth = 5; ctx.strokeStyle = '#fdf6e3'; ctx.stroke();
    drawIcon(ctx, icon, x, y, Math.round(r * 1.55), '#ffffff');
    if (node.done) textShadow(ctx, '✓', x + r - 4, y - r + 6, 34, '#148f7a');
    // Label the rooms that shape a route; plain fights stay icon-only.
    const labelled = isAvail || ['elite', 'shop', 'rest', 'boss'].includes(node.type);
    if (labelled && !node.done) {
      const side = x > 640 ? -1 : 1;
      const lx = node.type === 'boss' ? x : x + side * (r + 64);
      const ly = node.type === 'boss' ? y - r - 28 : y;
      const lw = label.length > 5 ? 138 : 112;
      rr(ctx, lx - lw / 2, ly - 21, lw, 42, 21);
      ctx.fillStyle = isAvail ? 'rgba(11,90,74,0.94)' : 'rgba(11,58,48,0.85)'; ctx.fill();
      ctx.lineWidth = 3; ctx.strokeStyle = '#fdf6e3'; ctx.stroke();
      text(ctx, label, lx, ly + 1, 26, '#ffffff');
    }
    if (isAvail) region('node', x - r - 8, y - r - 8, (r + 8) * 2, (r + 8) * 2, { idx: node.id });
  }
  // boss panel + counts plate
  const boss = bossPanel(run.act, run.map.bossKey);
  panel(ctx, 892, 84, 356, 620);
  text(ctx, 'THE BOSS AWAITS', 1070, 118, 32, '#c0392b');
  ctx.beginPath(); ctx.arc(1070, 244, 100, 0, Math.PI * 2);
  const portrait = ctx.createLinearGradient(1070, 144, 1070, 344);
  portrait.addColorStop(0, '#63c7b4'); portrait.addColorStop(0.65, '#f7df9e'); portrait.addColorStop(1, '#dd9f4c');
  ctx.fillStyle = portrait; ctx.fill();
  ctx.lineWidth = 6; ctx.strokeStyle = '#d4a017'; ctx.stroke();
  const fakeFoe = {
    body: boss.body, hue: boss.hue, accent: boss.accent, phase: 1,
    flash: 0, block: 0, slot: { x: 966, y: 138, w: 208, h: 214 },
  };
  drawFoe(ctx, fakeFoe, G.time);
  const bossName = boss.name.toUpperCase();
  let nameSize = 36;
  ctx.font = `800 ${nameSize}px "Trebuchet MS", sans-serif`;
  while (ctx.measureText(bossName).width > 332 && nameSize > 24) {
    nameSize -= 2; ctx.font = `800 ${nameSize}px "Trebuchet MS", sans-serif`;
  }
  text(ctx, bossName, 1070, 368, nameSize, '#2b1a08');
  text(ctx, `HP ${boss.hp}`, 1070, 406, 38, '#c0392b');
  text(ctx, 'PHASE I', 982, 448, 28, '#566573');
  text(ctx, 'PHASE II', 1158, 448, 28, '#922b21');
  boss.phase1.split(' \u2192 ').forEach((ln, i) =>
    text(ctx, ln, 982, 484 + i * 33, 26, '#566573'));
  boss.phase2.split(' \u2192 ').forEach((ln, i) =>
    text(ctx, ln, 1158, 484 + i * 33, 26, '#922b21'));
  ctx.beginPath(); ctx.moveTo(932, 588); ctx.lineTo(1208, 588);
  ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(185,119,14,0.5)'; ctx.stroke();
  text(ctx, 'PHASE II AT HALF HP', 1070, 616, 24, '#922b21');
  text(ctx, '240 cards \u00b7 48 foes \u00b7 72 charms', 1070, 650, 23, '#2b1a08');
  text(ctx, '9 bosses \u00b7 51 rooms', 1070, 680, 23, '#2b1a08');
  // one big run plate instead of a tiny footer: deck, charms, seed
  panel(ctx, 36, 724, 712, 56);
  text(ctx, `DECK ${run.deck.length} \u00b7 CHARMS ${run.charms.length} \u00b7 SEED ${formatSeed(run.seed)}`,
    392, 753, 28, '#2b1a08');
  drawFloaters(ctx);
}

// ---- draft ----------------------------------------------------------------
export function renderDraft(ctx) {
  const run = G.run;
  drawBackdrop(ctx, W, H, run.act, G.time);
  drawHud(ctx);
  const title = G.draft.nodeType === 'boss' ? 'BOSS SPOILS'
    : G.draft.nodeType === 'elite' ? 'ELITE SPOILS' : 'CHOOSE A CARD';
  textShadow(ctx, title, 640, 102, 58, '#ffffff');
  const pity = G.draft.nodeType === 'elite' || G.draft.nodeType === 'boss';
  panel(ctx, 330, 128, 620, 46);
  text(ctx, pity
    ? `+${G.draft.gold} gold · elite pity: 1 RARE guaranteed`
    : `+${G.draft.gold} gold · deck ${run.deck.length} cards · skip +${G.draft.skipGold} gold`,
  640, 152, 27, '#2b1a08');
  G.draft.offers.forEach((offer, i) => {
    const x = 92 + i * 300, y = 184;
    const def = CARDS[offer.defId];
    drawCard(ctx, x, y, 280, 368, offer, { glow: def.rarity === 2 });
    // rarity + the synergy this pick buys, one big pill per card
    const pill = `${RARITY_NAMES[def.rarity].toUpperCase()} \u00b7 ${riderTag(def)}`;
    rr(ctx, x, y + 380, 280, 52, 26);
    ctx.fillStyle = def.rarity === 2 ? '#b9770e'
      : def.rarity === 1 ? '#148f7a' : '#8a6d4b';
    ctx.fill();
    ctx.lineWidth = 4; ctx.strokeStyle = '#fdf6e3'; ctx.stroke();
    let pillSize = 27;
    ctx.font = `800 ${pillSize}px "Trebuchet MS", sans-serif`;
    while (ctx.measureText(pill).width > 252 && pillSize > 16) {
      pillSize -= 1; ctx.font = `800 ${pillSize}px "Trebuchet MS", sans-serif`;
    }
    text(ctx, pill, x + 140, y + 407, pillSize, '#ffffff');
    region('draft-card', x, y, 280, 368, { idx: i });
  });
  // Skip is a smaller, airier panel: real gold for a lean deck, no grey slab.
  rr(ctx, 1010, 232, 190, 300, 18);
  ctx.fillStyle = '#566573'; ctx.fill();
  ctx.lineWidth = 5; ctx.strokeStyle = '#fdf6e3'; ctx.stroke();
  text(ctx, 'SKIP', 1105, 322, 48, '#ffffff');
  drawIcon(ctx, 'coin', 1060, 404, 42, '#f1c40f');
  text(ctx, `+${G.draft.skipGold}`, 1132, 405, 44, '#f9e79f');
  text(ctx, 'gold \u00b7 lean deck', 1105, 468, 22, 'rgba(255,255,255,0.92)');
  region('draft-skip', 1010, 252, 190, 256);
  // deck composition strip: real archetype counts from the run deck
  const comp = {};
  for (const inst of run.deck) {
    const a = CARDS[inst.defId].arch.toUpperCase();
    comp[a] = (comp[a] || 0) + 1;
  }
  const top = Object.entries(comp).sort((a, b) => b[1] - a[1]).slice(0, 5);
  panel(ctx, 92, 630, 902, 112);
  text(ctx, `YOUR DECK \u00b7 ${run.deck.length} CARDS`, 126, 660, 28, '#b9770e', 'left');
  top.forEach(([name, n], i) => {
    const bx = 126 + i * 176;
    text(ctx, `${name} ${n}`, bx, 700, 27, '#2b1a08', 'left');
    rr(ctx, bx, 714, Math.min(148, n * 26), 10, 5);
    ctx.fillStyle = '#148f7a'; ctx.fill();
  });
  drawFloaters(ctx);
}

// ---- shop -----------------------------------------------------------------
export function renderShop(ctx) {
  const run = G.run;
  drawBackdrop(ctx, W, H, run.act, G.time);
  drawHud(ctx);
  textShadow(ctx, 'DUNE MARKET', 640, 112, 56, '#ffffff');
  G.shop.stock.forEach((item, i) => {
    const x = 52 + i * 216, y = 160;
    drawCard(ctx, x, y, 200, 268, item, { dim: item.sold || run.gold < item.price });
    if (item.sold) textShadow(ctx, 'SOLD', x + 100, y + 134, 44, '#c0392b');
    else {
      drawIcon(ctx, 'coin', x + 62, y + 302, 36, '#f1c40f');
      textShadow(ctx, String(item.price), x + 96, y + 303, 36, '#ffffff', 'left');
      region('shop-card', x, y, 200, 268, { idx: i });
    }
  });
  // charm + removal services
  const charm = G.shop.charm;
  panel(ctx, 52, 520, 520, 150);
  if (charm && !G.shop.charmSold) {
    ctx.beginPath(); ctx.arc(130, 595, 46, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(27,38,49,0.9)'; ctx.fill();
    ctx.lineWidth = 5; ctx.strokeStyle = charm.color; ctx.stroke();
    drawIcon(ctx, charm.icon, 130, 595, 58, charm.color);
    text(ctx, charm.name.toUpperCase(), 196, 562, 32, '#2b1a08', 'left');
    wrapWords(charm.text, 34).forEach((ln, i) =>
      text(ctx, ln, 196, 600 + i * 30, 25, '#566573', 'left'));
    drawIcon(ctx, 'coin', 488, 640, 34, '#f1c40f');
    text(ctx, String(charmPrice(charm)), 514, 641, 34, '#2b1a08', 'left');
    region('shop-charm', 52, 520, 520, 150);
  } else {
    text(ctx, 'CHARM SOLD', 312, 595, 36, '#a9a9a9');
  }
  panel(ctx, 596, 520, 360, 150);
  text(ctx, 'FORGET A CARD', 776, 562, 32, '#2b1a08');
  text(ctx, G.shop.removed ? 'Done. The sand keeps it.'
    : `Remove a random card · ${G.shop.removePrice} gold`, 776, 606, 26, '#566573');
  if (!G.shop.removed) region('shop-remove', 596, 520, 360, 150);
  bigButton(ctx, 'leave', 980, 520, 248, 150, 'LEAVE', '#148f7a');
  drawFloaters(ctx);
}

// ---- rest -----------------------------------------------------------------
export function renderRest(ctx) {
  const run = G.run;
  drawBackdrop(ctx, W, H, run.act, G.time);
  drawHud(ctx);
  drawHero(ctx, 90, 280, 280, 360, G.time);
  textShadow(ctx, 'OASIS REST', 640, 118, 58, '#ffffff');
  if (G.restMode === 'upgrade') {
    textShadow(ctx, 'CHOOSE A CARD TO UPGRADE', 640, 172, 36, '#0b5a4a');
    const plain = run.deck.map((inst, i) => ({ inst, i })).filter(({ inst }) => !inst.up);
    plain.slice(0, 14).forEach(({ inst, i }, k) => {
      const x = 420 + (k % 7) * 118, y = 216 + Math.floor(k / 7) * 196;
      drawCard(ctx, x, y, 110, 148, inst, {});
      region('rest-upgrade-card', x, y, 110, 148, { idx: i });
    });
    if (!plain.length) textShadow(ctx, 'Every card already gilded.', 640, 380, 36, '#ffffff');
    bigButton(ctx, 'rest-back', 520, 640, 240, 68, 'BACK', '#566573');
  } else {
    const healAmt = Math.round(run.maxHp * 0.3);
    bigButton(ctx, 'rest-heal', 440, 250, 400, 110, `HEAL ${healAmt}`, '#148f7a');
    textShadow(ctx, `HP ${run.hp}/${run.maxHp}`, 640, 398, 32, '#ffffff');
    bigButton(ctx, 'rest-upgrade', 440, 440, 400, 110, 'UPGRADE A CARD', '#b9770e');
    textShadow(ctx, 'or bury deep and gild for free', 640, 592, 28, '#0b5a4a');
  }
  drawFloaters(ctx);
}

// ---- event / treasure -----------------------------------------------------
export function renderEvent(ctx) {
  const run = G.run;
  drawBackdrop(ctx, W, H, run.act, G.time);
  drawHud(ctx);
  const ev = G.event.ev;
  panel(ctx, 290, 110, 700, 540);
  drawIcon(ctx, 'question', 640, 186, 72, '#6c3483');
  text(ctx, ev.title.toUpperCase(), 640, 252, 46, '#2b1a08');
  wrapWords(ev.body, 52).forEach((ln, i) =>
    text(ctx, ln, 640, 308 + i * 34, 29, '#566573'));
  if (G.event.resolved) {
    wrapWords(G.event.resolved, 50).forEach((ln, i) =>
      text(ctx, ln, 640, 452 + i * 34, 30, '#148f7a'));
    bigButton(ctx, 'event-continue', 490, 552, 300, 72, 'CONTINUE', '#148f7a');
  } else {
    ev.choices.forEach((choice, i) => {
      const y = 446 + i * 104;
      rr(ctx, 350, y, 580, 88, 16);
      ctx.fillStyle = i === 0 ? '#148f7a' : '#b9770e'; ctx.fill();
      ctx.lineWidth = 5; ctx.strokeStyle = '#fdf6e3'; ctx.stroke();
      text(ctx, choice.label, 640, y + 30, 32, '#ffffff');
      text(ctx, choice.note, 640, y + 64, 25, 'rgba(255,255,255,0.9)');
      region('event-choice', 350, y, 580, 88, { idx: i });
    });
  }
  drawFloaters(ctx);
}

export function renderTreasure(ctx) {
  const run = G.run;
  drawBackdrop(ctx, W, H, run.act, G.time);
  drawHud(ctx);
  textShadow(ctx, 'BURIED TREASURE', 640, 140, 60, '#ffffff');
  drawIcon(ctx, 'chest', 640, 330, 240, '#b9770e');
  const t = G.treasure;
  textShadow(ctx, `+${t.gold} gold`, 640, 492, 44, '#f1c40f');
  if (t.charm) {
    ctx.beginPath(); ctx.arc(640, 562, 40, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(27,38,49,0.9)'; ctx.fill();
    ctx.lineWidth = 5; ctx.strokeStyle = t.charm.color; ctx.stroke();
    drawIcon(ctx, t.charm.icon, 640, 562, 52, t.charm.color);
    textShadow(ctx, t.charm.name.toUpperCase(), 640, 632, 34, '#ffffff');
    textShadow(ctx, t.charm.text, 640, 670, 27, '#0b5a4a');
  }
  bigButton(ctx, 'treasure-take', 490, 700, 300, 72, 'TAKE ALL', '#c0392b');
  drawFloaters(ctx);
}

// ---- summary --------------------------------------------------------------
export function renderSummary(ctx) {
  const s = G.summary;
  drawBackdrop(ctx, W, H, s.won ? 2 : 3, G.time);
  drawHero(ctx, 110, 300, 300, 390, G.time);
  textShadow(ctx, s.won ? 'THE DUNE GIVES BACK' : 'BURIED IN THE DUNE',
    720, 140, 62, s.won ? '#f1c40f' : '#ffffff');
  textShadow(ctx, s.won
    ? 'Three acts crossed. Every buried card came up gilded.'
    : `The run ends in act ${roman(s.act)}. The sand keeps the rest.`,
  720, 202, 30, '#0b5a4a');
  panel(ctx, 440, 248, 560, 330);
  const rows = [
    ['Rooms cleared', `${s.rooms} / ${TOTAL_ROOMS}`],
    ['Foes buried', String(s.kills)],
    ['Cards buried', String(s.buried)],
    ['Cards exhumed', String(s.exhumed)],
    ['Deck size', String(s.deckSize)],
    ['Charms held', String(s.charms)],
    ['Seed', formatSeed(s.seed)],
  ];
  rows.forEach(([label, value], i) => {
    const y = 292 + i * 42;
    text(ctx, label, 490, y, 30, '#566573', 'left');
    text(ctx, value, 950, y, 32, '#2b1a08', 'right');
  });
  bigButton(ctx, 'summary-new', 440, 612, 270, 76, 'NEW RUN', '#c0392b');
  bigButton(ctx, 'summary-title', 730, 612, 270, 76, 'TITLE', '#2471a3');
  textShadow(ctx, countsLine(), 720, 736, 28, '#ffffff');
  drawFloaters(ctx);
}
