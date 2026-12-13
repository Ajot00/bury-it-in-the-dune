// foes-art.js — eleven foe body plans, painted big and two-tone.
import { ellipse, poly, limb, rr } from './art.js';

// ---- foes -----------------------------------------------------------------
export function drawFoe(ctx, foe, t = 0) {
  const { x, y, w, h } = foe.slot;
  const cx = x + w / 2;
  const groundY = y + h;
  const bob = Math.sin(t * 2.4 + foe.slot.x) * 5;
  ellipse(ctx, cx, groundY - 6, w * 0.5, 20, 'rgba(100,58,16,0.32)');
  ellipse(ctx, cx, groundY - 8, w * 0.42, 15, 'rgba(80,44,10,0.5)');
  // warm halo so the body lifts off the sky, rim arc on the sun side
  const halo = ctx.createRadialGradient(cx, y + h * 0.46, 20, cx, y + h * 0.46, w * 0.62);
  halo.addColorStop(0, 'rgba(255,236,170,0.42)');
  halo.addColorStop(1, 'rgba(255,236,170,0)');
  ctx.fillStyle = halo;
  ctx.fillRect(cx - w * 0.66, y - 30, w * 1.32, h + 60);
  ctx.save();
  if (foe.flash > 0) ctx.globalAlpha = 0.55 + 0.45 * Math.abs(Math.sin(foe.flash * 14));
  const body = foe.flash > 0.55 ? '#ffffff' : foe.hue;
  const accent = foe.accent;
  const s = Math.min(w / 252, h / 316) * (foe.boss ? 1.13 : 1.04);
  const top = y + (h - 316 * s) / 2 + bob + (foe.boss ? 16 : 0);
  if (foe.boss) {
    // boss aura: a burning ring + orbiting shards, phase II runs red
    const aura = ctx.createRadialGradient(cx, y + h * 0.46, 30, cx, y + h * 0.46, w * 0.52);
    aura.addColorStop(0, foe.phase === 2 ? 'rgba(231,76,60,0.30)' : 'rgba(241,196,15,0.26)');
    aura.addColorStop(1, 'rgba(241,196,15,0)');
    ctx.fillStyle = aura; ctx.fillRect(cx - w * 0.55, y - 40, w * 1.1, h + 70);
    ctx.beginPath();
    ctx.ellipse(cx, y + h * 0.48, w * 0.4, h * 0.44, 0, 0, Math.PI * 2);
    ctx.lineWidth = 5;
    ctx.strokeStyle = foe.phase === 2 ? 'rgba(231,76,60,0.55)' : 'rgba(212,160,23,0.5)';
    ctx.setLineDash([16, 12]); ctx.lineDashOffset = -t * 26; ctx.stroke(); ctx.setLineDash([]);
    for (let i = 0; i < 6; i++) {
      const a = t * 0.9 + i * 1.047;
      const sx2 = cx + Math.cos(a) * w * 0.42, sy2 = y + h * 0.48 + Math.sin(a) * h * 0.45;
      poly(ctx, [[sx2, sy2 - 11], [sx2 + 7, sy2], [sx2, sy2 + 11], [sx2 - 7, sy2]],
        foe.phase === 2 ? '#e74c3c' : '#d4a017');
    }
  }
  if (foe.flash > 0) ctx.translate(foe.flash * 12, -foe.flash * 5); // recoil
  switch (foe.body) {
    case 'scorpion': drawScorpion(ctx, cx, top, s, body, accent, t); break;
    case 'djinn': drawDjinn(ctx, cx, top, s, body, accent, t, foe.phase); break;
    case 'scarab': drawScarab(ctx, cx, top, s, body, accent); break;
    case 'serpent': drawSerpent(ctx, cx, top, s, body, accent, t); break;
    case 'jackal': drawJackal(ctx, cx, top, s, body, accent); break;
    case 'golem': drawGolem(ctx, cx, top, s, body, accent, foe.phase); break;
    case 'moth': drawMoth(ctx, cx, top, s, body, accent, t); break;
    case 'crab': drawCrab(ctx, cx, top, s, body, accent); break;
    case 'bird': drawBird(ctx, cx, top, s, body, accent, t); break;
    case 'sphinx': drawSphinx(ctx, cx, top, s, body, accent, foe.phase); break;
    case 'wraith': drawWraith(ctx, cx, top, s, body, accent, t, foe.phase); break;
    default: drawGolem(ctx, cx, top, s, body, accent, 1);
  }
  ctx.restore();
  if (foe.block > 0) {
    ctx.beginPath();
    ctx.ellipse(cx, y + h - 2, w * 0.4, 14, 0, 0, Math.PI * 2);
    ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(36,113,163,0.8)'; ctx.stroke();
  }
}
function eyes(ctx, cx, cy, gap, r, color = '#1b2631') {
  ellipse(ctx, cx - gap, cy, r, r * 1.25, color);
  ellipse(ctx, cx + gap, cy, r, r * 1.25, color);
}
function drawScorpion(ctx, cx, top, s, body, accent, t) {
  const gy = top + 300 * s;
  for (let i = 0; i < 3; i++) {
    limb(ctx, cx - 52 * s, gy - 58 * s, cx - (104 + i * 8) * s, gy - (8 + i * 4) * s, 13 * s, body);
    limb(ctx, cx + 52 * s, gy - 58 * s, cx + (104 + i * 8) * s, gy - (8 + i * 4) * s, 13 * s, body);
  }
  ctx.beginPath();
  ctx.moveTo(cx + 66 * s, gy - 96 * s);
  ctx.bezierCurveTo(cx + 150 * s, gy - 210 * s, cx + 96 * s, top + 26 * s, cx + 8 * s, top + 44 * s);
  ctx.lineWidth = 30 * s; ctx.lineCap = 'round'; ctx.strokeStyle = body; ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(cx + 60 * s, gy - 104 * s);
  ctx.bezierCurveTo(cx + 138 * s, gy - 212 * s, cx + 90 * s, top + 34 * s, cx + 10 * s, top + 50 * s);
  ctx.lineWidth = 9 * s; ctx.strokeStyle = 'rgba(255,214,110,0.65)'; ctx.stroke();
  for (let i = 1; i <= 3; i++) {
    const px = cx + (120 - i * 30) * s, py = gy - (150 + i * 42) * s;
    ellipse(ctx, px, py, 11 * s, 11 * s, accent);
    ellipse(ctx, px - 5 * s, py - 5 * s, 6 * s, 6 * s, 'rgba(255,243,196,0.8)');
  }
  poly(ctx, [[cx - 6 * s, top + 30 * s], [cx + 26 * s, top + 58 * s], [cx - 30 * s, top + 72 * s]], accent);
  ellipse(ctx, cx, gy - 86 * s, 92 * s, 62 * s, body);
  ellipse(ctx, cx + 34 * s, gy - 66 * s, 58 * s, 40 * s, 'rgba(90,20,10,0.35)');
  ellipse(ctx, cx, gy - 108 * s, 64 * s, 40 * s, accent);
  ellipse(ctx, cx - 22 * s, gy - 124 * s, 34 * s, 18 * s, 'rgba(255,243,196,0.55)');
  // shell segment arcs
  ctx.strokeStyle = 'rgba(90,20,10,0.45)'; ctx.lineWidth = 6 * s; ctx.lineCap = 'round';
  [-38, 0, 38].forEach((off) => {
    ctx.beginPath();
    ctx.arc(cx + off * s, gy - 88 * s, 44 * s, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();
  });
  // shell hatch texture
  ctx.lineCap = 'round';
  for (let i = 0; i < 12; i++) {
    const hx = cx - 66 + (i % 6) * 26, hy = gy - 118 + Math.floor(i / 6) * 34;
    ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(hx + 15, hy - 6);
    ctx.lineWidth = 4 * s;
    ctx.strokeStyle = i % 2 ? 'rgba(255,214,110,0.35)' : 'rgba(90,20,10,0.35)';
    ctx.stroke();
  }
  // shell plate rivets + segment shading
  [-58, -20, 20, 58].forEach((off) => {
    ellipse(ctx, cx + off * s, gy - 132 * s, 5 * s, 5 * s, 'rgba(255,243,196,0.85)');
    ellipse(ctx, cx + off * s, gy - 52 * s, 5 * s, 5 * s, 'rgba(90,20,10,0.6)');
  });
  // jointed leg knees
  for (let i = 0; i < 3; i++) for (const dir of [-1, 1]) {
    ellipse(ctx, cx + dir * (84 + i * 6) * s, gy - (44 + i * 6) * s, 10 * s, 10 * s, accent);
  }
  // venom glow on the stinger
  ellipse(ctx, cx - 2 * s, top + 44 * s, 13 * s, 13 * s, 'rgba(46,204,113,0.55)');
  ellipse(ctx, cx - 2 * s, top + 44 * s, 6 * s, 6 * s, '#2ecc71');
  ellipse(ctx, cx - 58 * s, gy - 96 * s, 40 * s, 44 * s, body);
  ellipse(ctx, cx - 72 * s, gy - 112 * s, 20 * s, 24 * s, 'rgba(255,243,196,0.30)');
  eyes(ctx, cx - 66 * s, gy - 108 * s, 16 * s, 7 * s, '#f9e79f');
  // angry brow ridge + fangs: it means business
  limb(ctx, cx - 92 * s, gy - 126 * s, cx - 66 * s, gy - 116 * s, 8 * s, 'rgba(90,20,10,0.85)');
  limb(ctx, cx - 40 * s, gy - 126 * s, cx - 66 * s, gy - 116 * s, 8 * s, 'rgba(90,20,10,0.85)');
  poly(ctx, [[cx - 84 * s, gy - 78 * s], [cx - 74 * s, gy - 78 * s], [cx - 79 * s, gy - 60 * s]], '#fdf6e3');
  poly(ctx, [[cx - 56 * s, gy - 78 * s], [cx - 46 * s, gy - 78 * s], [cx - 51 * s, gy - 60 * s]], '#fdf6e3');
  for (const dir of [-1, 1]) {
    limb(ctx, cx + dir * 70 * s, gy - 70 * s, cx + dir * 112 * s, gy - 118 * s, 17 * s, body);
    ellipse(ctx, cx + dir * 118 * s, gy - 132 * s, 30 * s, 22 * s, body, dir * 0.5);
    poly(ctx, [[cx + dir * 118 * s, gy - 150 * s], [cx + dir * 152 * s, gy - 178 * s], [cx + dir * 128 * s, gy - 128 * s]], accent);
  }
  void t;
}
function drawDjinn(ctx, cx, top, s, body, accent, t, phase) {
  const gy = top + 310 * s;
  ctx.beginPath();
  ctx.moveTo(cx - 58 * s, gy - 130 * s);
  ctx.bezierCurveTo(cx - 90 * s, gy - 70 * s, cx + 66 * s, gy - 66 * s, cx + 30 * s, gy - 8 * s);
  ctx.bezierCurveTo(cx + 4 * s, gy - 44 * s, cx - 40 * s, gy - 40 * s, cx - 26 * s, gy - 96 * s);
  ctx.bezierCurveTo(cx - 16 * s, gy - 140 * s, cx + 30 * s, gy - 150 * s, cx + 58 * s, gy - 130 * s);
  ctx.closePath();
  ctx.fillStyle = body; ctx.globalAlpha *= 0.82; ctx.fill(); ctx.globalAlpha /= 0.82;
  // smoke swirls in the tail
  ctx.strokeStyle = 'rgba(255,243,196,0.5)'; ctx.lineWidth = 6 * s; ctx.lineCap = 'round';
  [0, 1].forEach((i) => {
    ctx.beginPath();
    ctx.arc(cx + (i ? 18 : -22) * s, gy - (52 + i * 44) * s, (26 - i * 6) * s, Math.PI * 0.2, Math.PI * 1.5);
    ctx.stroke();
  });
  ctx.beginPath();
  ctx.moveTo(cx - 46 * s, gy - 118 * s);
  ctx.bezierCurveTo(cx - 82 * s, top + 96 * s, cx - 42 * s, top + 66 * s, cx, top + 62 * s);
  ctx.bezierCurveTo(cx + 42 * s, top + 66 * s, cx + 82 * s, top + 96 * s, cx + 46 * s, gy - 118 * s);
  ctx.closePath();
  const torso = ctx.createLinearGradient(cx - 70 * s, top + 62 * s, cx + 70 * s, gy - 118 * s);
  torso.addColorStop(0, body);
  torso.addColorStop(1, 'rgba(11,58,48,0.85)');
  ctx.fillStyle = body; ctx.fill();
  ctx.fillStyle = torso; ctx.fill();
  ellipse(ctx, cx - 26 * s, top + 118 * s, 24 * s, 44 * s, 'rgba(255,243,196,0.28)');
  ctx.beginPath();
  ctx.moveTo(cx + 40 * s, top + 66 * s);
  ctx.bezierCurveTo(cx + 78 * s, top + 96 * s, cx + 62 * s, gy - 118 * s, cx + 62 * s, gy - 118 * s);
  ctx.lineWidth = 7 * s; ctx.strokeStyle = 'rgba(255,214,110,0.7)'; ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(cx - 50 * s, gy - 150 * s); ctx.lineTo(cx + 54 * s, gy - 196 * s);
  ctx.lineWidth = 15 * s; ctx.strokeStyle = accent; ctx.stroke();
  ellipse(ctx, cx, gy - 172 * s, 13 * s, 13 * s, '#c0392b');
  limb(ctx, cx - 52 * s, top + 104 * s, cx - 116 * s, top + 52 * s, 24 * s, body);
  limb(ctx, cx + 52 * s, top + 104 * s, cx + 116 * s, top + 52 * s, 24 * s, body);
  for (const dir of [-1, 1]) {
    const hx = cx + dir * 122 * s, hy = top + 44 * s + Math.sin(t * 5 + dir) * 5 * s;
    ellipse(ctx, hx, hy, 24 * s, 24 * s, 'rgba(217,164,65,0.55)');
    ellipse(ctx, hx, hy, 14 * s, 14 * s, accent);
  }
  // torso hatch texture
  ctx.lineCap = 'round';
  for (let i = 0; i < 10; i++) {
    const hx = cx - 44 + (i % 5) * 22, hy = top + 150 + Math.floor(i / 5) * 52;
    ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(hx + 12 * s, hy - 6 * s);
    ctx.lineWidth = 4 * s;
    ctx.strokeStyle = i % 2 ? 'rgba(255,243,196,0.22)' : 'rgba(6,46,38,0.30)';
    ctx.stroke();
  }
  // pecs + abs shading, gold cuffs, jewel chain: a body, not a trapezoid
  ctx.strokeStyle = 'rgba(6,46,38,0.55)'; ctx.lineWidth = 6 * s; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(cx - 26 * s, top + 122 * s, 24 * s, 0.15 * Math.PI, 0.9 * Math.PI); ctx.stroke();
  ctx.beginPath(); ctx.arc(cx + 26 * s, top + 122 * s, 24 * s, 0.1 * Math.PI, 0.85 * Math.PI); ctx.stroke();
  limb(ctx, cx, top + 140 * s, cx, gy - 150 * s, 5 * s, 'rgba(6,46,38,0.45)');
  [0, 1].forEach((i) => {
    ctx.beginPath();
    ctx.arc(cx, top + (158 + i * 30) * s, 26 * s, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
  });
  for (const dir of [-1, 1]) {
    ellipse(ctx, cx + dir * 104 * s, top + 66 * s, 17 * s, 17 * s, '#d4a017');
    ellipse(ctx, cx + dir * 104 * s, top + 66 * s, 9 * s, 9 * s, body);
  }
  for (let i = 0; i < 7; i++) {
    const a = Math.PI * (0.18 + i * 0.107);
    ellipse(ctx, cx + Math.cos(a) * 44 * s, top + 96 * s + Math.sin(a) * 30 * s, 5 * s, 5 * s, '#f1c40f');
  }
  ellipse(ctx, cx, top + 132 * s, 10 * s, 13 * s, '#c0392b');
  ellipse(ctx, cx, top + 44 * s, 38 * s, 42 * s, body);
  ellipse(ctx, cx - 16 * s, top + 36 * s, 15 * s, 20 * s, 'rgba(255,243,196,0.30)');
  ctx.beginPath();
  ctx.ellipse(cx, top + 16 * s, 50 * s, 28 * s, 0, Math.PI, Math.PI * 2);
  ctx.fillStyle = phase === 2 ? '#c0392b' : accent; ctx.fill();
  rr(ctx, cx - 52 * s, top + 8 * s, 104 * s, 20 * s, 10 * s);
  ctx.fillStyle = phase === 2 ? '#922b21' : accent; ctx.fill();
  ellipse(ctx, cx, top + 2 * s, 11 * s, 11 * s, '#c0392b');
  eyes(ctx, cx, top + 44 * s, 15 * s, 6 * s, phase === 2 ? '#ff6b5e' : '#f9e79f');
  limb(ctx, cx - 26 * s, top + 30 * s, cx - 6 * s, top + 36 * s, 6 * s, 'rgba(6,46,38,0.9)');
  limb(ctx, cx + 26 * s, top + 30 * s, cx + 6 * s, top + 36 * s, 6 * s, 'rgba(6,46,38,0.9)');
  // grin with teeth + goatee
  ctx.beginPath();
  ctx.arc(cx, top + 56 * s, 19 * s, 0.12 * Math.PI, 0.88 * Math.PI);
  ctx.lineWidth = 7 * s; ctx.strokeStyle = '#fdf6e3'; ctx.stroke();
  poly(ctx, [[cx - 10 * s, top + 74 * s], [cx + 10 * s, top + 74 * s], [cx, top + 104 * s]], 'rgba(6,46,38,0.9)');
  ellipse(ctx, cx - 40 * s, top + 62 * s, 7 * s, 10 * s, accent);
  ellipse(ctx, cx + 40 * s, top + 62 * s, 7 * s, 10 * s, accent);
}
function drawScarab(ctx, cx, top, s, body, accent) {
  const gy = top + 300 * s;
  for (let i = 0; i < 3; i++) {
    limb(ctx, cx - 60 * s, gy - 60 * s, cx - 112 * s, gy - (6 + i * 26) * s, 12 * s, '#1b2631');
    limb(ctx, cx + 60 * s, gy - 60 * s, cx + 112 * s, gy - (6 + i * 26) * s, 12 * s, '#1b2631');
  }
  ellipse(ctx, cx, top + 44 * s, 40 * s, 40 * s, '#f1c40f');
  ellipse(ctx, cx, top + 44 * s, 29 * s, 29 * s, '#f9e79f');
  limb(ctx, cx - 30 * s, top + 120 * s, cx - 24 * s, top + 78 * s, 11 * s, '#1b2631');
  limb(ctx, cx + 30 * s, top + 120 * s, cx + 24 * s, top + 78 * s, 11 * s, '#1b2631');
  ellipse(ctx, cx, gy - 108 * s, 96 * s, 104 * s, body);
  ctx.beginPath();
  ctx.ellipse(cx, gy - 108 * s, 96 * s, 104 * s, 0, Math.PI * 1.05, Math.PI * 1.95);
  ctx.fillStyle = accent; ctx.globalAlpha *= 0.35; ctx.fill(); ctx.globalAlpha /= 0.35;
  limb(ctx, cx, gy - 206 * s, cx, gy - 16 * s, 7 * s, 'rgba(27,38,49,0.6)');
  for (const dir of [-1, 1]) {
    ctx.beginPath();
    ctx.ellipse(cx + dir * 48 * s, gy - 112 * s, 40 * s, 84 * s, dir * 0.22, 0, Math.PI * 2);
    ctx.lineWidth = 6 * s; ctx.strokeStyle = accent; ctx.stroke();
  }
  ellipse(ctx, cx, gy - 196 * s, 34 * s, 28 * s, '#1b2631');
  eyes(ctx, cx, gy - 200 * s, 14 * s, 6 * s, '#f1c40f');
}
function drawSerpent(ctx, cx, top, s, body, accent, t) {
  const gy = top + 308 * s;
  ellipse(ctx, cx, gy - 34 * s, 108 * s, 40 * s, body);
  ellipse(ctx, cx, gy - 78 * s, 84 * s, 36 * s, body);
  ellipse(ctx, cx, gy - 78 * s, 84 * s, 20 * s, accent);
  ctx.globalAlpha *= 0.35;
  ellipse(ctx, cx, gy - 34 * s, 108 * s, 22 * s, accent);
  ctx.globalAlpha /= 0.35;
  const sway = Math.sin(t * 2.2) * 10 * s;
  ctx.beginPath();
  ctx.moveTo(cx - 30 * s, gy - 90 * s);
  ctx.bezierCurveTo(cx - 74 * s, top + 150 * s, cx - 40 * s + sway, top + 84 * s, cx + sway, top + 66 * s);
  ctx.bezierCurveTo(cx + 40 * s + sway, top + 84 * s, cx + 74 * s, top + 150 * s, cx + 30 * s, gy - 90 * s);
  ctx.closePath();
  ctx.fillStyle = body; ctx.fill();
  ellipse(ctx, cx + sway, top + 128 * s, 30 * s, 52 * s, accent);
  ctx.globalAlpha *= 0.5;
  ellipse(ctx, cx + sway, top + 128 * s, 30 * s, 52 * s, '#fdf6e3');
  ctx.globalAlpha /= 0.5;
  ellipse(ctx, cx + sway, top + 52 * s, 36 * s, 30 * s, body);
  eyes(ctx, cx + sway, top + 46 * s, 15 * s, 6.5 * s, '#f1c40f');
  limb(ctx, cx + sway, top + 74 * s, cx + sway, top + 96 * s, 5 * s, '#c0392b');
  limb(ctx, cx + sway, top + 96 * s, cx + sway - 10 * s, top + 106 * s, 4 * s, '#c0392b');
  limb(ctx, cx + sway, top + 96 * s, cx + sway + 10 * s, top + 106 * s, 4 * s, '#c0392b');
  poly(ctx, [[cx + sway - 14 * s, top + 68 * s], [cx + sway - 6 * s, top + 68 * s], [cx + sway - 10 * s, top + 84 * s]], '#fdf6e3');
  poly(ctx, [[cx + sway + 14 * s, top + 68 * s], [cx + sway + 6 * s, top + 68 * s], [cx + sway + 10 * s, top + 84 * s]], '#fdf6e3');
}
function drawJackal(ctx, cx, top, s, body, accent) {
  const gy = top + 308 * s;
  limb(ctx, cx - 34 * s, gy - 110 * s, cx - 44 * s, gy - 6 * s, 22 * s, body);
  limb(ctx, cx + 36 * s, gy - 110 * s, cx + 52 * s, gy - 6 * s, 22 * s, body);
  ctx.beginPath();
  ctx.moveTo(cx + 52 * s, gy - 150 * s);
  ctx.quadraticCurveTo(cx + 116 * s, gy - 130 * s, cx + 108 * s, gy - 60 * s);
  ctx.lineWidth = 16 * s; ctx.lineCap = 'round'; ctx.strokeStyle = body; ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(cx - 56 * s, gy - 96 * s);
  ctx.bezierCurveTo(cx - 66 * s, top + 110 * s, cx - 34 * s, top + 84 * s, cx, top + 82 * s);
  ctx.bezierCurveTo(cx + 34 * s, top + 84 * s, cx + 66 * s, top + 110 * s, cx + 56 * s, gy - 96 * s);
  ctx.closePath();
  ctx.fillStyle = body; ctx.fill();
  ctx.beginPath();
  ctx.moveTo(cx - 54 * s, gy - 140 * s); ctx.lineTo(cx + 54 * s, gy - 190 * s);
  ctx.lineWidth = 18 * s; ctx.strokeStyle = accent; ctx.stroke();
  limb(ctx, cx - 48 * s, top + 116 * s, cx - 100 * s, top + 176 * s, 20 * s, body);
  limb(ctx, cx + 48 * s, top + 116 * s, cx + 102 * s, top + 84 * s, 20 * s, body);
  ctx.beginPath();
  ctx.arc(cx + 116 * s, top + 62 * s, 44 * s, -0.4, 1.9);
  ctx.lineWidth = 11 * s; ctx.strokeStyle = '#d6dbdf'; ctx.stroke();
  poly(ctx, [[cx - 34 * s, top + 40 * s], [cx - 44 * s, top - 34 * s], [cx - 8 * s, top + 22 * s]], body);
  poly(ctx, [[cx + 34 * s, top + 40 * s], [cx + 44 * s, top - 34 * s], [cx + 8 * s, top + 22 * s]], body);
  poly(ctx, [[cx - 30 * s, top + 30 * s], [cx - 38 * s, top - 18 * s], [cx - 14 * s, top + 18 * s]], accent);
  poly(ctx, [[cx + 30 * s, top + 30 * s], [cx + 38 * s, top - 18 * s], [cx + 14 * s, top + 18 * s]], accent);
  ellipse(ctx, cx, top + 48 * s, 36 * s, 40 * s, body);
  ctx.beginPath();
  ctx.moveTo(cx - 20 * s, top + 62 * s);
  ctx.lineTo(cx - 58 * s, top + 86 * s);
  ctx.lineTo(cx - 16 * s, top + 92 * s);
  ctx.closePath();
  ctx.fillStyle = body; ctx.fill();
  ellipse(ctx, cx - 58 * s, top + 85 * s, 8 * s, 7 * s, '#1b2631');
  eyes(ctx, cx + 2 * s, top + 42 * s, 15 * s, 6 * s, '#f1c40f');
  ctx.beginPath();
  ctx.arc(cx, top + 88 * s, 34 * s, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.lineWidth = 12 * s; ctx.strokeStyle = '#d4a017'; ctx.stroke();
}
function drawGolem(ctx, cx, top, s, body, accent, phase) {
  const gy = top + 312 * s;
  limb(ctx, cx - 46 * s, gy - 92 * s, cx - 56 * s, gy - 4 * s, 40 * s, body);
  limb(ctx, cx + 46 * s, gy - 92 * s, cx + 56 * s, gy - 4 * s, 40 * s, body);
  rr(ctx, cx - 92 * s, top + 84 * s, 184 * s, 168 * s, 26 * s);
  ctx.fillStyle = body; ctx.fill();
  rr(ctx, cx - 92 * s, top + 84 * s, 184 * s, 52 * s, 26 * s);
  ctx.fillStyle = accent; ctx.globalAlpha *= 0.4; ctx.fill(); ctx.globalAlpha /= 0.4;
  limb(ctx, cx - 92 * s, top + 168 * s, cx + 92 * s, top + 168 * s, 6 * s, 'rgba(27,38,49,0.45)');
  limb(ctx, cx, top + 136 * s, cx, top + 252 * s, 6 * s, 'rgba(27,38,49,0.45)');
  ellipse(ctx, cx, top + 196 * s, 24 * s, 24 * s, phase === 2 ? '#e74c3c' : '#f1c40f');
  ellipse(ctx, cx, top + 196 * s, 13 * s, 13 * s, '#fff3c4');
  if (phase === 2) {
    limb(ctx, cx - 70 * s, top + 100 * s, cx - 30 * s, top + 170 * s, 5 * s, '#e74c3c');
    limb(ctx, cx + 66 * s, top + 110 * s, cx + 28 * s, top + 186 * s, 5 * s, '#e74c3c');
  }
  limb(ctx, cx - 92 * s, top + 104 * s, cx - 124 * s, gy - 78 * s, 42 * s, body);
  limb(ctx, cx + 92 * s, top + 104 * s, cx + 124 * s, gy - 78 * s, 42 * s, body);
  ellipse(ctx, cx - 126 * s, gy - 62 * s, 30 * s, 28 * s, body);
  ellipse(ctx, cx + 126 * s, gy - 62 * s, 30 * s, 28 * s, body);
  rr(ctx, cx - 40 * s, top + 22 * s, 80 * s, 66 * s, 14 * s);
  ctx.fillStyle = body; ctx.fill();
  rr(ctx, cx - 52 * s, top + 2 * s, 104 * s, 26 * s, 8 * s);
  ctx.fillStyle = accent; ctx.fill();
  eyes(ctx, cx, top + 54 * s, 17 * s, 7 * s, phase === 2 ? '#e74c3c' : '#f1c40f');
}
function drawMoth(ctx, cx, top, s, body, accent, t) {
  const gy = top + 300 * s;
  const flap = Math.sin(t * 7) * 0.16;
  for (const dir of [-1, 1]) {
    ctx.save();
    ctx.translate(cx, top + 130 * s);
    ctx.rotate(dir * (0.5 + flap));
    ellipse(ctx, dir * 84 * s, 0, 92 * s, 44 * s, body);
    ellipse(ctx, dir * 96 * s, -4 * s, 30 * s, 24 * s, accent);
    ellipse(ctx, dir * 96 * s, -4 * s, 15 * s, 12 * s, '#1b2631');
    ctx.restore();
    ctx.save();
    ctx.translate(cx, top + 196 * s);
    ctx.rotate(dir * (0.95 + flap * 0.7));
    ellipse(ctx, dir * 66 * s, 0, 70 * s, 34 * s, body);
    ctx.globalAlpha *= 0.75;
    ellipse(ctx, dir * 66 * s, 0, 70 * s, 34 * s, accent);
    ctx.restore();
  }
  ellipse(ctx, cx, top + 178 * s, 34 * s, 96 * s, '#4a235a');
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.arc(cx, top + (132 + i * 34) * s, 30 * s, 0.1 * Math.PI, 0.9 * Math.PI);
    ctx.lineWidth = 6 * s; ctx.strokeStyle = accent; ctx.stroke();
  }
  ellipse(ctx, cx, top + 76 * s, 30 * s, 30 * s, '#4a235a');
  eyes(ctx, cx, top + 72 * s, 13 * s, 8 * s, '#f1c40f');
  for (const dir of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(cx + dir * 12 * s, top + 52 * s);
    ctx.quadraticCurveTo(cx + dir * 52 * s, top + 6 * s, cx + dir * 76 * s, top + 26 * s);
    ctx.lineWidth = 6 * s; ctx.strokeStyle = '#4a235a'; ctx.stroke();
    ellipse(ctx, cx + dir * 78 * s, top + 28 * s, 9 * s, 9 * s, accent);
  }
  void gy;
}
function drawCrab(ctx, cx, top, s, body, accent) {
  const gy = top + 300 * s;
  for (let i = 0; i < 3; i++) {
    limb(ctx, cx - 70 * s, gy - 66 * s, cx - 122 * s, gy - (4 + i * 30) * s, 12 * s, body);
    limb(ctx, cx + 70 * s, gy - 66 * s, cx + 122 * s, gy - (4 + i * 30) * s, 12 * s, body);
  }
  ellipse(ctx, cx, gy - 118 * s, 104 * s, 78 * s, body);
  ctx.beginPath();
  ctx.ellipse(cx, gy - 150 * s, 104 * s, 52 * s, 0, Math.PI, Math.PI * 2);
  ctx.fillStyle = accent; ctx.globalAlpha *= 0.45; ctx.fill(); ctx.globalAlpha /= 0.45;
  for (let i = -2; i <= 2; i++) {
    poly(ctx, [[cx + i * 38 * s - 12 * s, gy - 188 * s], [cx + i * 38 * s + 12 * s, gy - 188 * s], [cx + i * 38 * s, gy - 224 * s]], body);
  }
  limb(ctx, cx - 26 * s, gy - 186 * s, cx - 34 * s, gy - 232 * s, 9 * s, body);
  limb(ctx, cx + 26 * s, gy - 186 * s, cx + 34 * s, gy - 232 * s, 9 * s, body);
  ellipse(ctx, cx - 36 * s, gy - 240 * s, 13 * s, 13 * s, '#fdf6e3');
  ellipse(ctx, cx + 36 * s, gy - 240 * s, 13 * s, 13 * s, '#fdf6e3');
  ellipse(ctx, cx - 36 * s, gy - 240 * s, 6 * s, 6 * s, '#1b2631');
  ellipse(ctx, cx + 36 * s, gy - 240 * s, 6 * s, 6 * s, '#1b2631');
  for (const dir of [-1, 1]) {
    limb(ctx, cx + dir * 84 * s, gy - 130 * s, cx + dir * 116 * s, gy - 196 * s, 20 * s, body);
    ellipse(ctx, cx + dir * 120 * s, gy - 226 * s, 36 * s, 46 * s, body, dir * 0.35);
    poly(ctx, [[cx + dir * 104 * s, gy - 262 * s], [cx + dir * 146 * s, gy - 300 * s], [cx + dir * 132 * s, gy - 244 * s]], accent);
  }
  void top;
}
function drawBird(ctx, cx, top, s, body, accent, t) {
  const gy = top + 304 * s;
  const flap = Math.sin(t * 4.2) * 14 * s;
  for (const dir of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(cx + dir * 30 * s, top + 130 * s);
    ctx.quadraticCurveTo(cx + dir * 128 * s, top + 52 * s - flap, cx + dir * 138 * s, top + 148 * s - flap);
    ctx.quadraticCurveTo(cx + dir * 84 * s, top + 168 * s, cx + dir * 34 * s, top + 196 * s);
    ctx.closePath();
    ctx.fillStyle = body; ctx.fill();
    ctx.beginPath();
    ctx.moveTo(cx + dir * 44 * s, top + 150 * s);
    ctx.quadraticCurveTo(cx + dir * 104 * s, top + 104 * s - flap, cx + dir * 116 * s, top + 152 * s - flap);
    ctx.lineWidth = 8 * s; ctx.strokeStyle = accent; ctx.stroke();
  }
  ellipse(ctx, cx, top + 186 * s, 52 * s, 88 * s, body);
  ellipse(ctx, cx, top + 210 * s, 34 * s, 58 * s, accent);
  ctx.globalAlpha *= 0.55;
  ellipse(ctx, cx, top + 210 * s, 34 * s, 58 * s, '#fdf6e3');
  ctx.globalAlpha /= 0.55;
  for (let i = -1; i <= 1; i++) {
    poly(ctx, [[cx + i * 22 * s - 10 * s, gy - 44 * s], [cx + i * 22 * s + 10 * s, gy - 44 * s], [cx + i * 34 * s, gy + 2 * s]], body);
  }
  ellipse(ctx, cx, top + 84 * s, 34 * s, 36 * s, body);
  poly(ctx, [[cx - 16 * s, top + 92 * s], [cx - 62 * s, top + 112 * s], [cx - 12 * s, top + 118 * s]], accent);
  eyes(ctx, cx + 4 * s, top + 78 * s, 14 * s, 6.5 * s, '#f1c40f');
  for (let i = 0; i < 3; i++) {
    limb(ctx, cx + (i - 1) * 12 * s, top + 54 * s, cx + (i - 1) * 22 * s, top + 14 * s, 7 * s, accent);
  }
  limb(ctx, cx - 18 * s, gy - 36 * s, cx - 26 * s, gy - 2 * s, 9 * s, accent);
  limb(ctx, cx + 18 * s, gy - 36 * s, cx + 26 * s, gy - 2 * s, 9 * s, accent);
}
function drawSphinx(ctx, cx, top, s, body, accent, phase) {
  const gy = top + 308 * s;
  ellipse(ctx, cx + 10 * s, gy - 84 * s, 112 * s, 64 * s, body);
  limb(ctx, cx - 66 * s, gy - 70 * s, cx - 104 * s, gy - 14 * s, 30 * s, body);
  limb(ctx, cx - 20 * s, gy - 66 * s, cx - 44 * s, gy - 12 * s, 30 * s, body);
  ellipse(ctx, cx - 108 * s, gy - 12 * s, 24 * s, 14 * s, body);
  ellipse(ctx, cx - 48 * s, gy - 10 * s, 24 * s, 14 * s, body);
  ctx.beginPath();
  ctx.moveTo(cx + 112 * s, gy - 110 * s);
  ctx.quadraticCurveTo(cx + 152 * s, gy - 170 * s, cx + 128 * s, gy - 216 * s);
  ctx.lineWidth = 15 * s; ctx.lineCap = 'round'; ctx.strokeStyle = body; ctx.stroke();
  ellipse(ctx, cx + 128 * s, gy - 222 * s, 13 * s, 16 * s, accent);
  ctx.beginPath();
  ctx.moveTo(cx - 78 * s, gy - 96 * s);
  ctx.bezierCurveTo(cx - 88 * s, top + 120 * s, cx - 52 * s, top + 88 * s, cx - 30 * s, top + 84 * s);
  ctx.lineTo(cx + 6 * s, top + 84 * s);
  ctx.bezierCurveTo(cx + 30 * s, top + 130 * s, cx + 26 * s, gy - 110 * s, cx + 8 * s, gy - 92 * s);
  ctx.closePath();
  ctx.fillStyle = body; ctx.fill();
  poly(ctx, [[cx - 72 * s, top + 118 * s], [cx - 58 * s, top + 26 * s], [cx + 34 * s, top + 26 * s], [cx + 44 * s, top + 118 * s], [cx + 12 * s, top + 92 * s], [cx - 40 * s, top + 92 * s]],
    phase === 2 ? '#922b21' : accent);
  for (let i = 0; i < 4; i++) {
    limb(ctx, cx - (52 - i * 26) * s, top + 34 * s, cx - (60 - i * 28) * s, top + 108 * s, 7 * s, 'rgba(27,38,49,0.5)');
  }
  ellipse(ctx, cx - 12 * s, top + 66 * s, 32 * s, 38 * s, '#c98a5a');
  eyes(ctx, cx - 12 * s, top + 62 * s, 13 * s, 5.5 * s, '#1b2631');
  limb(ctx, cx - 24 * s, top + 88 * s, cx, top + 88 * s, 5 * s, '#7a4a16');
  ellipse(ctx, cx - 12 * s, top + 20 * s, 10 * s, 10 * s, '#c0392b');
}
function drawWraith(ctx, cx, top, s, body, accent, t, phase) {
  const gy = top + 312 * s;
  const sway = Math.sin(t * 1.8) * 8 * s;
  ctx.beginPath();
  ctx.moveTo(cx - 66 * s + sway, gy - 30 * s);
  ctx.bezierCurveTo(cx - 92 * s, top + 150 * s, cx - 56 * s, top + 58 * s, cx + sway, top + 44 * s);
  ctx.bezierCurveTo(cx + 56 * s, top + 58 * s, cx + 92 * s, top + 150 * s, cx + 66 * s + sway, gy - 30 * s);
  for (let i = 0; i < 5; i++) {
    const hx = cx + (44 - i * 22) * s + sway;
    ctx.lineTo(hx, gy - (6 + (i % 2) * 26) * s);
  }
  ctx.closePath();
  const grad = ctx.createLinearGradient(cx, top, cx, gy);
  grad.addColorStop(0, body);
  grad.addColorStop(1, 'rgba(43,26,8,0.25)');
  ctx.fillStyle = grad; ctx.fill();
  ellipse(ctx, cx + sway, top + 92 * s, 40 * s, 48 * s, '#1b2631');
  ellipse(ctx, cx + sway - 15 * s, top + 88 * s, 7 * s, 10 * s, phase === 2 ? '#e74c3c' : accent);
  ellipse(ctx, cx + sway + 15 * s, top + 88 * s, 7 * s, 10 * s, phase === 2 ? '#e74c3c' : accent);
  ellipse(ctx, cx + sway, top + 118 * s, 10 * s, 14 * s, phase === 2 ? '#e74c3c' : accent);
  limb(ctx, cx - 58 * s, top + 150 * s, cx - 118 * s, top + 210 * s, 20 * s, body);
  limb(ctx, cx + 58 * s, top + 150 * s, cx + 118 * s, top + 210 * s, 20 * s, body);
  for (const dir of [-1, 1]) {
    for (let i = 0; i < 3; i++) {
      limb(ctx, cx + dir * 118 * s, top + 210 * s,
        cx + dir * (132 + i * 6) * s, top + (238 + Math.abs(i - 1) * -8) * s, 5 * s, accent);
    }
  }
  for (let i = 0; i < 6; i++) {
    const ex = cx + Math.sin(t * 1.3 + i * 2.1) * 96 * s;
    const ey = top + (90 + i * 36) * s + Math.cos(t * 2 + i) * 8 * s;
    ellipse(ctx, ex, ey, 5 * s, 5 * s, accent);
  }
}