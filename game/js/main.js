// main.js — boot, game loop, mouse + keyboard input, and action routing.
// Screens render into one 1280x800 canvas; every clickable thing registers a
// region during render, and this module dispatches clicks by region id.

import { G, newRun, resumeRun, persist, completeAct, endRun, makeDraft,
  makeShop, makeEvent, makeTreasure, applyEventEffect, gainCharm,
  logLine, banner, floater } from './state.js';
import { startCombat, playCard, buryCard, exhumePit, endTurn, hookAmount } from './combat.js';
import { renderCombat, W, H } from './render-combat.js';
import { renderTitle, renderMap, renderDraft, renderShop, renderRest,
  renderEvent, renderTreasure, renderSummary, renderHelp } from './render-screens.js';
import { CARDS, makeInstance } from './cards-data.js';
import { rollCharm, charmPrice } from './charms-data.js';
import { runRng, commitRng } from './state.js';
import { initAudio, toggleMute, sfx, startMotif, setWindLevel } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = W;
canvas.height = H;

function fitCanvas() {
  const scale = Math.min(window.innerWidth / W, window.innerHeight / H);
  canvas.style.width = `${Math.floor(W * scale)}px`;
  canvas.style.height = `${Math.floor(H * scale)}px`;
}
window.addEventListener('resize', fitCanvas);
fitCanvas();

// ---- node flow ------------------------------------------------------------
function enterNode(node) {
  const run = G.run;
  run.map.current = node.id;
  G.currentNode = node;
  persist();
  switch (node.type) {
    case 'combat': case 'elite': case 'boss': startCombat(node); break;
    case 'shop': makeShop(); break;
    case 'rest': G.restMode = null; G.screen = 'rest'; break;
    case 'event': makeEvent(); break;
    case 'treasure': makeTreasure(); break;
    default: G.screen = 'map';
  }
  setWindLevel(node.type === 'combat' || node.type === 'elite' || node.type === 'boss' ? 1 : 0.3);
}

function completeNode() {
  const node = G.currentNode;
  if (node && !node.done) {
    node.done = true;
    G.run.roomsCleared += 1;
  }
  persist();
}

function afterDraft() {
  const nodeType = G.draft.nodeType;
  G.draft = null;
  if (nodeType === 'boss') {
    const result = completeAct();
    if (result === 'win') { endRun(true); sfx.win(); return; }
    banner(`ACT ${['', 'I', 'II', 'III'][G.run.act]}`, 'The dune changes its mind');
  }
  G.screen = 'map';
  persist();
}

let combatEndTimer = -1;
function onCombatWon() {
  const node = G.currentNode;
  completeNode();
  const nodeType = G.combat.nodeType;
  // elites and bosses drop a charm on top of the draft
  if (nodeType === 'elite' || nodeType === 'boss') {
    const rng = runRng();
    const charm = rollCharm(rng, G.run.act, G.run.charms);
    commitRng(rng);
    if (charm) {
      gainCharm(charm);
      G.pendingCharm = charm;
    }
  }
  makeDraft(nodeType);
  if (G.pendingCharm) {
    banner('CHARM GAINED', `${G.pendingCharm.name} — ${G.pendingCharm.text}`);
    G.pendingCharm = null;
  }
  void node;
}

function checkCombatEnd(dt) {
  const c = G.combat;
  if (!c || !c.over || G.screen !== 'combat') return;
  if (combatEndTimer < 0) combatEndTimer = 1.15;
  combatEndTimer -= dt;
  if (combatEndTimer > 0) return;
  combatEndTimer = -1;
  if (c.won) onCombatWon();
  else endRun(false);
}

// ---- actions --------------------------------------------------------------
function act(id, data = {}) {
  const run = G.run;
  switch (id) {
    case 'new-run':
      initAudio(); startMotif();
      newRun(G.seedInput);
      G.screen = 'map';
      banner('ACT I', 'Bury a card. Trust the sand.');
      sfx.draft();
      break;
    case 'continue':
      initAudio(); startMotif();
      if (resumeRun()) G.screen = 'map';
      break;
    case 'help': G.helpOpen = true; break;
    case 'help-close': G.helpOpen = false; break;
    case 'mute': toggleMute(); break;
    case 'seed-up': G.seedInput = (G.seedInput + 1) % 100000000; break;
    case 'seed-down': G.seedInput = (G.seedInput + 99999999) % 100000000; break;
    case 'node': {
      const node = run.map.nodes[data.idx];
      sfx.click();
      enterNode(node);
      break;
    }
    case 'card':
      G.selectedCard = G.selectedCard === data.idx ? -1 : data.idx;
      sfx.select();
      break;
    case 'foe':
      G.selectedFoe = data.idx;
      sfx.select();
      break;
    case 'play':
      if (playCard(G.selectedCard)) checkCombatEnd(0);
      break;
    case 'bury':
      buryCard(G.selectedCard);
      break;
    case 'pit':
      exhumePit(data.idx);
      break;
    case 'end-turn':
      endTurn();
      break;
    case 'draft-card': {
      const offer = G.draft.offers[data.idx];
      run.deck.push(makeInstance(offer.defId, offer.up));
      run.gold += G.draft.gold;
      logLine(`Drafted ${CARDS[offer.defId].name}.`);
      sfx.draft();
      afterDraft();
      break;
    }
    case 'draft-skip': {
      const keyGold = hookAmount('onDraft');
      run.gold += G.draft.gold + (G.draft.skipGold || 0) + keyGold;
      if (keyGold) logLine(`Key charm: +${keyGold} gold for skipping.`);
      sfx.coin();
      afterDraft();
      break;
    }
    case 'shop-card': {
      const item = G.shop.stock[data.idx];
      if (!item.sold && run.gold >= item.price) {
        run.gold -= item.price;
        item.sold = true;
        run.deck.push(makeInstance(item.defId, item.up));
        sfx.coin();
        persist();
      }
      break;
    }
    case 'shop-charm': {
      const charm = G.shop.charm;
      const price = charmPrice(charm);
      if (charm && !G.shop.charmSold && run.gold >= price) {
        run.gold -= price;
        G.shop.charmSold = true;
        gainCharm(charm);
        banner('CHARM GAINED', charm.name);
        sfx.coin();
      }
      break;
    }
    case 'shop-remove':
      if (!G.shop.removed && run.gold >= G.shop.removePrice && run.deck.length > 6) {
        run.gold -= G.shop.removePrice;
        G.shop.removed = true;
        const rng = runRng();
        const idx = rng.int(0, run.deck.length - 1);
        commitRng(rng);
        logLine(`Forgot ${CARDS[run.deck[idx].defId].name}.`);
        run.deck.splice(idx, 1);
        sfx.bury();
        persist();
      }
      break;
    case 'leave':
      completeNode();
      G.screen = 'map';
      break;
    case 'rest-heal': {
      const amt = Math.round(run.maxHp * 0.3) + hookAmount('onRest');
      run.hp = Math.min(run.maxHp, run.hp + amt);
      floater(640, 300, `+${amt}`, '#1e8449', 56);
      sfx.heal();
      completeNode();
      G.screen = 'map';
      break;
    }
    case 'rest-upgrade': G.restMode = 'upgrade'; break;
    case 'rest-back': G.restMode = null; break;
    case 'rest-upgrade-card': {
      const inst = run.deck[data.idx];
      if (inst && !inst.up) {
        inst.up = true;
        banner('UPGRADED', `${CARDS[inst.defId].name}+`);
        sfx.draft();
      }
      completeNode();
      G.restMode = null;
      G.screen = 'map';
      persist();
      break;
    }
    case 'event-choice': {
      const choice = G.event.ev.choices[data.idx];
      G.event.resolved = applyEventEffect(choice.effect);
      sfx.draft();
      break;
    }
    case 'event-continue':
      completeNode();
      G.screen = 'map';
      break;
    case 'treasure-take': {
      run.gold += G.treasure.gold;
      if (G.treasure.charm) gainCharm(G.treasure.charm);
      sfx.coin();
      completeNode();
      G.screen = 'map';
      persist();
      break;
    }
    case 'summary-new':
      newRun(G.seedInput + G.meta.runs);
      G.screen = 'map';
      break;
    case 'summary-title':
      G.screen = 'title';
      break;
    default: break;
  }
}

// ---- input ----------------------------------------------------------------
function canvasPos(evt) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (evt.clientX - rect.left) * (W / rect.width),
    y: (evt.clientY - rect.top) * (H / rect.height),
  };
}

canvas.addEventListener('pointerdown', (evt) => {
  initAudio(); startMotif();
  const { x, y } = canvasPos(evt);
  // last registered region wins (drawn on top)
  for (let i = G.regions.length - 1; i >= 0; i--) {
    const r = G.regions[i];
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) {
      act(r.id, r);
      return;
    }
  }
  if (G.screen === 'combat') G.selectedCard = -1;
});

window.addEventListener('keydown', (evt) => {
  initAudio(); startMotif();
  const key = evt.key.toLowerCase();
  if (G.helpOpen) {
    if (key === 'escape' || key === 'enter') G.helpOpen = false;
    return;
  }
  if (G.screen === 'combat' && G.combat && !G.combat.over) {
    if (key >= '1' && key <= '5') {
      const idx = Number(key) - 1;
      if (idx < G.combat.hand.length) { G.selectedCard = idx; sfx.select(); }
    } else if (key === 'enter') act('play');
    else if (key === 'b') act('bury');
    else if (key === 'q') act('pit', { idx: 0 });
    else if (key === 'w') act('pit', { idx: 1 });
    else if (key === 'e') act('pit', { idx: 2 });
    else if (key === ' ' || key === 'spacebar') { evt.preventDefault(); act('end-turn'); }
    else if (key === 'tab') {
      evt.preventDefault();
      const alive = G.combat.foes.map((f, i) => (f.dead ? -1 : i)).filter((i) => i >= 0);
      const pos = alive.indexOf(G.selectedFoe);
      G.selectedFoe = alive[(pos + 1) % alive.length] ?? 0;
    } else if (key === 'escape') G.selectedCard = -1;
  } else if (G.screen === 'draft') {
    if (key >= '1' && key <= '3') act('draft-card', { idx: Number(key) - 1 });
    else if (key === 's') act('draft-skip');
  } else if (G.screen === 'title') {
    if (key === 'enter') act('new-run');
    else if (key === 'h') G.helpOpen = true;
  }
  if (key === 'm') toggleMute();
});

// ---- loop -----------------------------------------------------------------
const RENDERERS = {
  title: renderTitle, map: renderMap, combat: renderCombat,
  draft: renderDraft, shop: renderShop, rest: renderRest,
  event: renderEvent, treasure: renderTreasure, summary: renderSummary,
};

let lastTs = performance.now();
function frame(ts) {
  const dt = Math.min(0.05, (ts - lastTs) / 1000);
  lastTs = ts;
  G.time += dt;
  // advance transient animation state
  for (const f of G.floaters) f.t += dt;
  G.floaters = G.floaters.filter((f) => f.t < f.life);
  for (const p of G.particles) {
    p.t += dt;
    p.x += p.vx * dt; p.y += p.vy * dt;
    p.vy += 520 * dt;
  }
  G.particles = G.particles.filter((p) => p.t < p.life);
  if (G.banner) G.banner.t += dt;
  const c = G.combat;
  if (c) {
    for (const foe of c.foes) foe.flash = Math.max(0, foe.flash - dt * 2.4);
    if (c.exhumeAnim) {
      c.exhumeAnim.t += dt;
      if (c.exhumeAnim.t > 1.45) c.exhumeAnim = null;
    }
    if (c.playAnim) { c.playAnim.t += dt; if (c.playAnim.t > 0.4) c.playAnim = null; }
  }
  checkCombatEnd(dt);
  G.regions = [];
  const render = RENDERERS[G.screen] || renderTitle;
  render(ctx);
  if (G.helpOpen && G.screen !== 'title') renderHelp(ctx);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// Exposed for accessibility tooling and automated playtesting: read-only
// views of state and click regions. No scene or screenshot shortcuts.
window.DUNE = { G, act };
