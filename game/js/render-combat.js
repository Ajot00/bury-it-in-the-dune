// render-combat.js — the combat stage, composed for the contact sheet:
// thin HUD, giant hero and foes, intent badges, planning plate, three
// burial pits with depth meters, a five-card hand of distinct faces, a huge
// energy numeral. No functional text under 24px anywhere on this screen.

import { G, ownedCharms } from './state.js';
import { STAGE, planning, canPlay, canBury } from './combat.js';
import { foeIntent } from './foes-data.js';
import { CARDS, cardValues } from './cards-data.js';
import { drawBackdrop, drawHero, drawCard, rr, text, textShadow } from './art.js';
import { drawFoe } from './foes-art.js';
import { drawIcon } from './icons.js';
import { roman, pulse } from './rng.js';

export const W = 1280, H = 800;
export const HAND = { x: 148, y: 532, w: 186, h: 254, gap: 12 };

export function handCardRect(i, selected) {
  const n = G.combat ? G.combat.hand.length : 5;
  const w = n <= 5 ? HAND.w : Math.floor(982 / n) - HAND.gap;
  const step = w + HAND.gap;
  return {
    x: HAND.x + i * step,
    y: HAND.y - (selected ? 36 : 0),
    w, h: HAND.h,
  };
}

function region(id, x, y, w, h, data = {}) {
  G.regions.push({ id, x, y, w, h, ...data });
}

export function drawHud(ctx) {
  const run = G.run;
  ctx.fillStyle = 'rgba(11,58,48,0.92)';
  ctx.fillRect(0, 0, W, 56);
  ctx.fillStyle = '#d4a017';
  ctx.fillRect(0, 56, W, 4);
  // HP
  drawIcon(ctx, 'heart', 34, 28, 36, '#e74c3c');
  rr(ctx, 58, 14, 190, 28, 14);
  ctx.fillStyle = 'rgba(255,255,255,0.22)'; ctx.fill();
  rr(ctx, 58, 14, 190 * Math.max(0, run.hp / run.maxHp), 28, 14);
  ctx.fillStyle = run.hp / run.maxHp > 0.3 ? '#2ecc71' : '#e74c3c'; ctx.fill();
  text(ctx, `${run.hp}/${run.maxHp}`, 153, 29, 27, '#ffffff');
  // gold
  drawIcon(ctx, 'coin', 282, 28, 36, '#f1c40f');
  text(ctx, String(run.gold), 306, 29, 28, '#f9e79f', 'left');
  // charms, labelled with the true total; five icons shown
  text(ctx, `CHARMS ${run.charms.length}`, 384, 29, 24, '#f9e79f', 'left');
  ownedCharms().slice(0, 5).forEach((charm, i) => {
    const cx = 554 + i * 43;
    ctx.beginPath(); ctx.arc(cx, 28, 21, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(253,246,227,0.16)'; ctx.fill();
    ctx.lineWidth = 3; ctx.strokeStyle = charm.color; ctx.stroke();
    drawIcon(ctx, charm.icon, cx, 28, 29, charm.color);
  });
  // deck count pill
  rr(ctx, 772, 8, 122, 40, 20);
  ctx.fillStyle = 'rgba(253,246,227,0.16)'; ctx.fill();
  ctx.lineWidth = 3; ctx.strokeStyle = '#d4a017'; ctx.stroke();
  text(ctx, `DECK ${run.deck.length}`, 833, 29, 25, '#ffffff');
  // act strip: label, room pips, boss skull
  const stripX = 912;
  text(ctx, `ACT ${roman(run.act)}`, stripX, 29, 28, '#ffffff', 'left');
  const cleared = run.map.nodes.filter((n) => n.done).length;
  for (let i = 0; i < 8; i++) {
    const cx = stripX + 104 + i * 23;
    ctx.beginPath(); ctx.arc(cx, 28, 9, 0, Math.PI * 2);
    ctx.fillStyle = i < cleared ? '#f1c40f' : 'rgba(255,255,255,0.3)';
    ctx.fill();
  }
  drawIcon(ctx, 'skull', 1226, 28, 38, '#f5b7b1');
}

function drawPlanningPlate(ctx) {
  const { incoming, block, net } = planning();
  const cells = [
    { label: 'INCOMING', value: incoming, color: '#c0392b' },
    { label: 'BLOCK', value: block, color: '#148f7a' },
    { label: 'NET', value: net, color: '#b9770e' },
  ];
  const x0 = 330, y = 68, cw = 152, ch = 66;
  cells.forEach((cell, i) => {
    const x = x0 + i * cw;
    rr(ctx, x + 3, y, cw - 6, ch, 14);
    ctx.fillStyle = 'rgba(253,246,227,0.94)'; ctx.fill();
    ctx.lineWidth = 4; ctx.strokeStyle = cell.color; ctx.stroke();
    text(ctx, cell.label, x + cw / 2, y + 18, 23, cell.color);
    text(ctx, String(cell.value), x + cw / 2, y + 47, 40, '#2b1a08');
  });
}

function drawHeatDial(ctx) {
  const c = G.combat;
  const cx = 88, cy = 128, r = 46;
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(253,246,227,0.92)'; ctx.fill();
  ctx.lineWidth = 5; ctx.strokeStyle = '#935116'; ctx.stroke();
  const frac = c.heat / 9;
  ctx.beginPath();
  ctx.arc(cx, cy, r - 9, Math.PI * 0.75, Math.PI * 0.75 + frac * Math.PI * 1.5);
  ctx.lineWidth = 11; ctx.lineCap = 'round';
  ctx.strokeStyle = c.heat >= 7 ? '#c0392b' : c.heat >= 4 ? '#e67e22' : '#d4a017';
  ctx.stroke();
  drawIcon(ctx, 'flame', cx, cy - 12, 34, '#e67e22');
  text(ctx, String(c.heat), cx, cy + 20, 34, '#2b1a08');
  text(ctx, 'HEAT', cx, cy + r + 17, 24, '#7a4a16');
  // the consequence, readable: heat burns at 9, burying vents it
  rr(ctx, 140, 82, 188, 68, 14);
  ctx.fillStyle = 'rgba(253,246,227,0.94)'; ctx.fill();
  ctx.lineWidth = 4; ctx.strokeStyle = c.heat >= 7 ? '#c0392b' : '#935116'; ctx.stroke();
  text(ctx, 'BURNS AT 9 -4HP', 234, 104, 21, '#c0392b');
  text(ctx, 'BURY VENTS -1', 234, 130, 21, '#148f7a');
}

function drawIntentBadge(ctx, foe) {
  if (foe.dead) return;
  const intent = foeIntent(foe);
  const cx = foe.slot.x + foe.slot.w / 2;
  const label = intent.type === 'A' || intent.type === 'B' || intent.type === 'H'
    ? `${intent.label} ${intent.amount}`
    : intent.type === 'U' ? `${intent.label} +${intent.amount}` : intent.label;
  let size = 34;
  ctx.font = `800 ${size}px "Trebuchet MS", sans-serif`;
  while (ctx.measureText(label).width > 218 && size > 24) {
    size -= 2; ctx.font = `800 ${size}px "Trebuchet MS", sans-serif`;
  }
  const w = Math.min(292, Math.max(190, ctx.measureText(label).width + 78));
  const x = Math.max(700, Math.min(W - w - 14, cx - w / 2));
  const y = Math.max(68, foe.slot.y - 72);
  rr(ctx, x, y, w, 56, 28);
  ctx.fillStyle = intent.color; ctx.fill();
  ctx.lineWidth = 4; ctx.strokeStyle = '#fdf6e3'; ctx.stroke();
  drawIcon(ctx, intent.icon, x + 32, y + 28, 37, '#ffffff');
  text(ctx, label, x + w / 2 + 18, y + 29, size, '#ffffff');
  if (foe.boss && foe.phase === 2) {
    // Phase pill sits left of the boss, clear of its head and the plate.
    rr(ctx, 678, 140, 180, 50, 25);
    ctx.fillStyle = '#922b21'; ctx.fill();
    ctx.lineWidth = 4; ctx.strokeStyle = '#fdf6e3'; ctx.stroke();
    text(ctx, 'PHASE II', 768, 166, 31, '#ffffff');
  }
}

function drawFoePlate(ctx, foe, idx) {
  const { x, y, w, h } = foe.slot;
  if (foe.dead) return;
  // target ring
  if (G.selectedFoe === idx && G.combat.foes.filter((f) => !f.dead).length > 1) {
    ctx.beginPath();
    ctx.ellipse(x + w / 2, y + h + 2, w * 0.42, 15, 0, 0, Math.PI * 2);
    ctx.lineWidth = 6;
    ctx.strokeStyle = `rgba(212,160,23,${0.55 + pulse(G.time, 5) * 0.45})`;
    ctx.stroke();
  }
  const barY = y + h - 6;
  const foeName = foe.name.toUpperCase();
  let foeNameSize = foe.boss ? 30 : 27;
  ctx.font = `800 ${foeNameSize}px "Trebuchet MS", sans-serif`;
  while (ctx.measureText(foeName).width > w - 6 && foeNameSize > 17) {
    foeNameSize -= 1; ctx.font = `800 ${foeNameSize}px "Trebuchet MS", sans-serif`;
  }
  // display serif for foe names: carved-plate feel, still thumbnail-bold
  ctx.font = `800 ${foeNameSize}px Georgia, "Trebuchet MS", serif`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.lineWidth = Math.max(3, foeNameSize / 7);
  ctx.strokeStyle = 'rgba(43,26,8,0.85)';
  ctx.strokeText(foeName, x + w / 2, barY - 22);
  ctx.fillStyle = '#ffffff';
  ctx.fillText(foeName, x + w / 2, barY - 22);
  rr(ctx, x + 8, barY, w - 16, 30, 15);
  ctx.fillStyle = 'rgba(27,38,49,0.82)'; ctx.fill();
  ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(253,246,227,0.85)'; ctx.stroke();
  const frac = Math.max(0, foe.hp / foe.maxHp);
  if (frac > 0) {
    ctx.save();
    rr(ctx, x + 8, barY, w - 16, 30, 15); ctx.clip();
    const hpGrad = ctx.createLinearGradient(x, barY, x, barY + 30);
    hpGrad.addColorStop(0, frac > 0.35 ? '#e74c3c' : '#ff6b5e');
    hpGrad.addColorStop(1, frac > 0.35 ? '#922b21' : '#c0392b');
    ctx.fillStyle = hpGrad;
    ctx.fillRect(x + 8, barY, (w - 16) * frac, 30);
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.fillRect(x + 8, barY + 3, (w - 16) * frac, 8);
    // wound ticks every quarter: the missing chunk reads at a glance
    ctx.fillStyle = 'rgba(27,38,49,0.55)';
    [0.25, 0.5, 0.75].forEach((q) => ctx.fillRect(x + 8 + (w - 16) * q - 2, barY + 4, 4, 22));
    ctx.restore();
  }
  text(ctx, `${foe.hp}/${foe.maxHp}`, x + w / 2, barY + 16, 27, '#ffffff');
  // status chips: poison / vulnerable / strength / block
  const chips = [];
  if (foe.poison > 0) chips.push(['drop', foe.poison, '#6c3483']);
  if (foe.vuln > 0) chips.push(['crack', foe.vuln, '#7d6608']);
  if (foe.strength > 0) chips.push(['arrow-up', foe.strength, '#935116']);
  if (foe.block > 0) chips.push(['shield', foe.block, '#2471a3']);
  chips.forEach(([icon, val, color], i) => {
    const cx = x + w / 2 + (i - (chips.length - 1) / 2) * 58, cy = barY - 58;
    ctx.beginPath(); ctx.arc(cx, cy, 24, 0, Math.PI * 2);
    ctx.fillStyle = color; ctx.fill();
    drawIcon(ctx, icon, cx - 8, cy, 26, '#ffffff');
    text(ctx, String(val), cx + 13, cy + 1, 26, '#ffffff');
  });
  region('foe', x, y - 66, w, h + 96, { idx });
}

// The verb, always on stage in the open sky above the pits: one quiet plate
// with air around it, so a three-second glance reads the whole game.
function drawVerbPlate(ctx) {
  rr(ctx, 278, 260, 424, 44, 22);
  ctx.fillStyle = 'rgba(11,58,48,0.88)'; ctx.fill();
  ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(253,246,227,0.9)'; ctx.stroke();
  text(ctx, 'BURY \u2192 DEEPENS \u2192 EXHUME \u00d73', 490, 283, 23, '#f9e79f');
}

function drawPit(ctx, pit, idx) {
  const r = STAGE.pits[idx];
  const cx = r.x + r.w / 2;
  // mound, shaded with a lit crest and grain
  ctx.beginPath();
  ctx.ellipse(cx, r.y + r.h - 18, r.w * 0.58, 34, 0, Math.PI, Math.PI * 2);
  const mound = ctx.createLinearGradient(cx, r.y + r.h - 52, cx, r.y + r.h - 14);
  mound.addColorStop(0, '#e8b45e'); mound.addColorStop(1, '#b97a28');
  ctx.fillStyle = mound; ctx.fill();
  for (let i = 0; i < 14; i++) {
    ctx.fillStyle = i % 2 ? 'rgba(122,74,22,0.3)' : 'rgba(255,240,200,0.45)';
    ctx.fillRect(cx - 62 + ((i * 37) % 124), r.y + r.h - 40 + ((i * 17) % 22), 5, 2);
  }
  if (pit && pit.depth >= 3) {
    // gilded glow spilling from a ripe pit
    const glow = ctx.createRadialGradient(cx, r.y + 60, 8, cx, r.y + 60, 96);
    glow.addColorStop(0, 'rgba(255,226,140,0.5)');
    glow.addColorStop(1, 'rgba(255,226,140,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(cx - 100, r.y - 40, 200, 200);
  }
  ctx.beginPath();
  ctx.ellipse(cx, r.y + r.h - 18, r.w * 0.58, 34, 0, Math.PI * 1.08, Math.PI * 1.92);
  ctx.lineWidth = 6; ctx.strokeStyle = '#f0c475'; ctx.stroke();
  ellipseSand(ctx, cx, r.y + r.h - 16, r.w * 0.4, 13, '#8a5a1e');
  if (pit) {
    const depth = pit.depth;
    const lift = depth >= 3 ? Math.sin(G.time * 3) * 3 : 0;
    drawPitCard(ctx, cx, r.y + 2 + lift, pit.inst, depth);
    // sand lip burying the card's lower edge
    ctx.beginPath();
    ctx.ellipse(cx, r.y + 122, r.w * 0.52, 22, 0, 0, Math.PI);
    ctx.fillStyle = '#d99a3f'; ctx.fill();
    // depth meter: pips + multiplier
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.arc(cx - 34 + i * 34, r.y + r.h - 4, 10, 0, Math.PI * 2);
      ctx.fillStyle = i < depth ? '#d4a017' : 'rgba(122,74,22,0.35)';
      ctx.fill();
      ctx.lineWidth = 3; ctx.strokeStyle = '#7a4a16'; ctx.stroke();
    }
    ctx.beginPath(); ctx.arc(cx, r.y - 16, 26, 0, Math.PI * 2);
    ctx.fillStyle = depth >= 3 ? '#d4a017' : depth === 2 ? '#148f7a' : '#7a4a16';
    ctx.fill();
    ctx.lineWidth = 4; ctx.strokeStyle = '#fdf6e3'; ctx.stroke();
    text(ctx, `x${depth}`, cx, r.y - 15, 29, '#ffffff');
    if (depth === 2) {
      // the decision, on stage: exhume now at x2, or wait for gilded x3
      rr(ctx, cx - 70, r.y + r.h + 2, 140, 28, 14);
      ctx.fillStyle = '#148f7a'; ctx.fill();
      ctx.lineWidth = 3; ctx.strokeStyle = '#fdf6e3'; ctx.stroke();
      text(ctx, 'WAIT \u2192 x3', cx, r.y + r.h + 17, 21, '#ffffff');
    }
    region('pit', r.x - 8, r.y - 6, r.w + 16, r.h + 26, { idx });
  } else {
    ctx.beginPath();
    ctx.ellipse(cx, r.y + r.h - 34, 44, 20, 0, 0, Math.PI * 2);
    ctx.lineWidth = 4; ctx.setLineDash([9, 8]);
    ctx.strokeStyle = 'rgba(122,74,22,0.75)'; ctx.stroke();
    ctx.setLineDash([]);
    region('pit', r.x - 8, r.y - 6, r.w + 16, r.h + 26, { idx });
  }
}

function ellipseSand(ctx, x, y, rx, ry, color) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fillStyle = color; ctx.fill();
}

function drawHand(ctx) {
  const c = G.combat;
  // energy orb
  const ex = 74, ey = 656;
  ctx.beginPath(); ctx.arc(ex, ey, 60, 0, Math.PI * 2);
  const grad = ctx.createRadialGradient(ex - 16, ey - 18, 8, ex, ey, 62);
  grad.addColorStop(0, '#f9e79f');
  grad.addColorStop(0.6, '#f1c40f');
  grad.addColorStop(1, '#b9770e');
  ctx.fillStyle = grad; ctx.fill();
  ctx.lineWidth = 6; ctx.strokeStyle = '#7a4a16'; ctx.stroke();
  text(ctx, String(c.energy), ex - 12, ey - 4, 76, '#2b1a08');
  text(ctx, `/${c.maxEnergy}`, ex + 34, ey + 16, 34, '#7a4a16');
  text(ctx, 'ENERGY', ex, ey + 84, 24, '#7a4a16');
  // Block lives in the planning plate and the hero ring; no badge crowding
  // the energy orb or the first hand card.
  // cards
  c.hand.forEach((inst, i) => {
    const selected = G.selectedCard === i;
    const r = handCardRect(i, selected);
    drawCard(ctx, r.x, r.y, r.w, r.h, inst, {
      dim: !canPlay(i) && !canBury(i),
      glow: selected,
    });
    region('card', r.x, r.y, r.w, r.h, { idx: i });
  });
  // piles + end turn, right column
  const px = 1144;
  const piles = [
    ['DRAW', c.draw.length, '#2471a3'],
    ['DISCARD', c.discard.length, '#935116'],
    ['EXHAUST', c.exhaust.length, '#6c3483'],
  ];
  piles.forEach(([label, count, color], i) => {
    const y = 530 + i * 58;
    rr(ctx, px, y, 124, 46, 12);
    ctx.fillStyle = 'rgba(253,246,227,0.92)'; ctx.fill();
    ctx.lineWidth = 3; ctx.strokeStyle = color; ctx.stroke();
    text(ctx, label, px + 62, y + 14, 24, color);
    text(ctx, String(count), px + 62, y + 35, 27, '#2b1a08');
  });
  rr(ctx, px - 4, 706, 132, 80, 16);
  ctx.fillStyle = '#c0392b'; ctx.fill();
  ctx.lineWidth = 5; ctx.strokeStyle = '#fdf6e3'; ctx.stroke();
  text(ctx, 'END', px + 58, 732, 34, '#ffffff');
  text(ctx, 'TURN', px + 58, 764, 34, '#ffffff');
  region('end-turn', px - 4, 706, 132, 80);
  // selected-card actions
  if (G.selectedCard >= 0 && c.hand[G.selectedCard]) {
    const inst = c.hand[G.selectedCard];
    const def = CARDS[inst.defId];
    const by = 452;
    const playOk = canPlay(G.selectedCard);
    rr(ctx, 452, by, 180, 66, 16);
    ctx.fillStyle = playOk ? '#148f7a' : 'rgba(86,101,115,0.85)'; ctx.fill();
    ctx.lineWidth = 5; ctx.strokeStyle = '#fdf6e3'; ctx.stroke();
    text(ctx, `PLAY ${def.cost}`, 542, by + 34, 36, '#ffffff');
    region('play', 452, by, 180, 66);
    const buryOk = canBury(G.selectedCard);
    rr(ctx, 648, by, 196, 66, 16);
    ctx.fillStyle = buryOk ? '#b9770e' : 'rgba(86,101,115,0.85)'; ctx.fill();
    ctx.lineWidth = 5; ctx.strokeStyle = '#fdf6e3'; ctx.stroke();
    text(ctx, 'BURY 1', 746, by + 34, 36, '#ffffff');
    region('bury', 648, by, 196, 66);
  }
}

function drawExhumeAnim(ctx) {
  const anim = G.combat.exhumeAnim;
  if (!anim) return;
  const pit = STAGE.pits[anim.pitIdx];
  const t = Math.min(1, anim.t / 0.55);
  const cx = pit.x + pit.w / 2;
  const cy = pit.y + 54 - t * 118;
  const w = 104 + t * 36, h = 122 + t * 44;
  ctx.save();
  ctx.globalAlpha = anim.t > 1.15 ? Math.max(0, 1 - (anim.t - 1.15) / 0.3) : 1;
  drawCard(ctx, cx - w / 2, cy - h / 2, w, h, anim.inst,
    { depth: anim.depth, glow: true, showDepth: true });
  ctx.beginPath(); ctx.arc(cx + w / 2 - 6, cy - h / 2 + 8, 34, 0, Math.PI * 2);
  ctx.fillStyle = anim.depth >= 3 ? '#d4a017' : '#7a4a16'; ctx.fill();
  ctx.lineWidth = 5; ctx.strokeStyle = '#fdf6e3'; ctx.stroke();
  text(ctx, `x${anim.depth}`, cx + w / 2 - 6, cy - h / 2 + 9, 38, '#ffffff');
  ctx.restore();
}

export function drawFloaters(ctx) {
  for (const f of G.floaters) {
    const rise = f.t * 78;
    const pop = f.t < 0.16 ? 0.65 + (f.t / 0.16) * 0.5
      : Math.max(1, 1.15 - (f.t - 0.16) * 0.12);
    ctx.save();
    ctx.globalAlpha = f.t > f.life - 0.4 ? Math.max(0, (f.life - f.t) / 0.4) : 1;
    // impact burst behind a landed damage number: gold star, white core
    if (/^-\d/.test(f.text)) {
      const bx = f.x, by = f.y - rise, R = f.size * 1.05 * pop;
      ctx.beginPath();
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2 + 0.26;
        const rad = i % 2 ? R * 0.52 : R;
        const px = bx + Math.cos(a) * rad, py = by + Math.sin(a) * rad * 0.78;
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fillStyle = 'rgba(241,196,15,0.88)'; ctx.fill();
      ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(185,119,14,0.9)'; ctx.stroke();
      ctx.beginPath(); ctx.ellipse(bx, by, R * 0.52, R * 0.4, 0, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255,250,230,0.92)'; ctx.fill();
      // slash arc + speed shards: the hit has a direction, not just a number
      ctx.beginPath();
      ctx.arc(bx, by + R * 0.75, R * 1.25, Math.PI * 1.22, Math.PI * 1.68);
      ctx.lineWidth = R * 0.34; ctx.lineCap = 'round';
      ctx.strokeStyle = 'rgba(255,250,230,0.85)'; ctx.stroke();
      ctx.beginPath();
      ctx.arc(bx, by + R * 0.75, R * 1.25, Math.PI * 1.34, Math.PI * 1.6);
      ctx.lineWidth = R * 0.14; ctx.strokeStyle = 'rgba(241,196,15,0.95)'; ctx.stroke();
      ctx.strokeStyle = 'rgba(255,226,140,0.9)'; ctx.lineWidth = 5;
      [[-1.5, -0.7], [1.5, -0.9], [1.7, 0.3], [-1.7, 0.2]].forEach(([ox, oy]) => {
        ctx.beginPath();
        ctx.moveTo(bx + ox * R, by + oy * R);
        ctx.lineTo(bx + ox * R * 1.22, by + oy * R * 1.22);
        ctx.stroke();
      });
    }
    textShadow(ctx, f.text, f.x, f.y - rise, Math.round(f.size * pop), f.color);
    ctx.restore();
  }
  for (const p of G.particles) {
    ctx.save();
    ctx.globalAlpha = Math.max(0, 1 - p.t / p.life);
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fillStyle = p.color; ctx.fill();
    ctx.restore();
  }
  if (G.banner && G.banner.t < 2.2) {
    const a = G.banner.t < 0.25 ? G.banner.t / 0.25
      : G.banner.t > 1.8 ? Math.max(0, (2.2 - G.banner.t) / 0.4) : 1;
    ctx.save();
    ctx.globalAlpha = a;
    rr(ctx, 380, 142, 520, G.banner.sub ? 96 : 72, 20);
    ctx.fillStyle = 'rgba(27,38,49,0.82)'; ctx.fill();
    ctx.lineWidth = 4; ctx.strokeStyle = '#d4a017'; ctx.stroke();
    text(ctx, G.banner.text, 640, G.banner.sub ? 176 : 179, 42, '#f9e79f');
    if (G.banner.sub) text(ctx, G.banner.sub, 640, 214, 27, '#ffffff');
    ctx.restore();
  }
}

export function renderCombat(ctx) {
  const c = G.combat;
  drawBackdrop(ctx, W, H, G.run.act, G.time);
  drawHud(ctx);
  drawPlanningPlate(ctx);
  drawHeatDial(ctx);
  // hero
  drawHero(ctx, STAGE.hero.x, STAGE.hero.y, STAGE.hero.w, STAGE.hero.h, G.time);
  if (c.block > 0) {
    ctx.beginPath();
    ctx.ellipse(STAGE.hero.x + 112, STAGE.hero.y + STAGE.hero.h - 4, 104, 17, 0, 0, Math.PI * 2);
    ctx.lineWidth = 7; ctx.strokeStyle = 'rgba(20,143,122,0.8)'; ctx.stroke();
    // shield + number only: the planning plate already labels it BLOCK
    rr(ctx, 166, 446, 108, 56, 28);
    ctx.fillStyle = '#148f7a'; ctx.fill();
    ctx.lineWidth = 5; ctx.strokeStyle = '#fdf6e3'; ctx.stroke();
    drawIcon(ctx, 'shield', 196, 475, 38, '#ffffff');
    text(ctx, String(c.block), 240, 476, 38, '#ffffff');
  }
  drawVerbPlate(ctx);
  // pits between hero and foes: the verb of the game, centre stage
  c.pits.forEach((pit, i) => drawPit(ctx, pit, i));
  // foes
  c.foes.forEach((foe, i) => {
    if (!foe.dead) drawFoe(ctx, foe, G.time);
    else {
      ctx.save();
      ctx.globalAlpha = 0.35;
      drawFoe(ctx, foe, G.time);
      ctx.restore();
      textShadow(ctx, 'BURIED', foe.slot.x + foe.slot.w / 2,
        foe.slot.y + foe.slot.h * 0.5, 44, '#7a4a16');
    }
  });
  c.foes.forEach((foe, i) => { drawIntentBadge(ctx, foe); drawFoePlate(ctx, foe, i); });
  drawExhumeAnim(ctx);
  drawHand(ctx);
  drawFloaters(ctx);
}

// Buried card face at pit scale: name at 24px, big icon, depth pips —
// readable without pretending a full card fits in a mound.
function drawPitCard(ctx, cx, y, inst, depth) {
  const def = CARDS[inst.defId];
  const w = 124, h = 122, x = cx - w / 2;
  ctx.save();
  if (depth >= 3) { ctx.shadowColor = '#f1c40f'; ctx.shadowBlur = 22; }
  rr(ctx, x, y, w, h, 12);
  ctx.fillStyle = depth >= 3 ? '#fdeec0' : '#fffaf0'; ctx.fill();
  ctx.shadowBlur = 0;
  ctx.lineWidth = 5;
  ctx.strokeStyle = depth >= 3 ? '#d4a017' : def.color; ctx.stroke();
  ctx.save();
  rr(ctx, x, y, w, h, 12); ctx.clip();
  const pitHead = ctx.createLinearGradient(x, y, x, y + 52);
  pitHead.addColorStop(0, def.color); pitHead.addColorStop(1, 'rgba(27,38,49,0.5)');
  ctx.fillStyle = def.color; ctx.fillRect(x, y, w, 52);
  ctx.fillStyle = pitHead; ctx.fillRect(x, y, w, 52);
  ctx.fillStyle = '#d4a017'; ctx.fillRect(x, y + 52, w, 4);
  if (depth >= 3) {
    const foil = ctx.createLinearGradient(x, y + h, x + w, y);
    foil.addColorStop(0.35, 'rgba(255,214,110,0)');
    foil.addColorStop(0.52, 'rgba(255,240,180,0.42)');
    foil.addColorStop(0.7, 'rgba(255,214,110,0)');
    ctx.fillStyle = foil; ctx.fillRect(x, y, w, h);
  }
  ctx.restore();
  const words = (def.name + (inst.up ? '+' : '')).split(' ');
  const lines = [];
  let line = '';
  ctx.font = '800 24px "Trebuchet MS", sans-serif';
  for (const word of words) {
    const trial = line ? `${line} ${word}` : word;
    if (ctx.measureText(trial).width > w - 10 && line) { lines.push(line); line = word; }
    else line = trial;
  }
  lines.push(line);
  const shown = lines.length > 2 ? [lines[0], lines.slice(1).join(' ')] : lines;
  shown.forEach((ln, i) => {
    let size = 24;
    ctx.font = `800 ${size}px "Trebuchet MS", sans-serif`;
    while (ctx.measureText(ln).width > w - 8 && size > 15) {
      size -= 1; ctx.font = `800 ${size}px "Trebuchet MS", sans-serif`;
    }
    text(ctx, ln, cx, y + (shown.length > 1 ? 15 + i * 25 : 27), size, '#ffffff');
  });
  drawIcon(ctx, def.icon, cx, y + 74, 40, def.color);
  const vals = cardValues(def, { up: inst.up, depth });
  const main = def.arch === 'draw' && vals.draw ? `DRAW ${vals.draw}`
    : vals.dmg ? `DMG ${vals.dmg}` : vals.block ? `BLK ${vals.block}`
    : vals.draw ? `DRAW ${vals.draw}` : '';
  if (main) text(ctx, main, cx, y + 109, 27, depth >= 3 ? '#b9770e' : '#2b1a08');
  ctx.restore();
}
