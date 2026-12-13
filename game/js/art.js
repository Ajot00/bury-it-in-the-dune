// art.js — all painting: layered painted desert backdrop, the nomad hero,
// eleven foe body plans, card faces, and the icon set. Canvas paths in a
// painterly poster style: gradient skies, rim-lit mesa layers, shaded
// bodies and scene-window cards, still sized to read at thumbnail scale —
// big bodies, strong contrast, no fine detail that dies at 300px.

import { CARDS, cardText, cardValues, RARITY_COLORS, synergyTag } from './cards-data.js';
import { drawIcon } from './icons.js';

export function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function text(ctx, s, x, y, size, color, align = 'center', weight = 800) {
  ctx.font = `${weight} ${size}px "Trebuchet MS", "Segoe UI", sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillStyle = color;
  ctx.fillText(s, x, y);
}

export function textShadow(ctx, s, x, y, size, color, align = 'center', weight = 800) {
  ctx.font = `${weight} ${size}px "Trebuchet MS", "Segoe UI", sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.lineWidth = Math.max(3, size / 7);
  ctx.strokeStyle = 'rgba(43,26,8,0.85)';
  ctx.strokeText(s, x, y);
  ctx.fillStyle = color;
  ctx.fillText(s, x, y);
}

export function ellipse(ctx, x, y, rx, ry, color, rot = 0) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
}

export function poly(ctx, pts, color) {
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
}

export function limb(ctx, x1, y1, x2, y2, w, color) {
  ctx.beginPath();
  ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
  ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.strokeStyle = color;
  ctx.stroke();
}

// ---- backdrop -------------------------------------------------------------
export function drawBackdrop(ctx, W, H, act = 1, t = 0) {
  const sky = ctx.createLinearGradient(0, 0, 0, H * 0.72);
  if (act === 1) { sky.addColorStop(0, '#1f8a9e'); sky.addColorStop(0.42, '#63c7b4'); sky.addColorStop(0.78, '#cfe8ae'); sky.addColorStop(1, '#f7df9e'); }
  else if (act === 2) { sky.addColorStop(0, '#177e9c'); sky.addColorStop(0.42, '#4fb8c4'); sky.addColorStop(0.78, '#bfe3b4'); sky.addColorStop(1, '#f9dfa0'); }
  else { sky.addColorStop(0, '#8e4a7a'); sky.addColorStop(0.42, '#e07a4e'); sky.addColorStop(0.78, '#f7b96e'); sky.addColorStop(1, '#f9dfa0'); }
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);
  // painted cloud bands: soft horizontal strokes, high and clear of plates
  for (let i = 0; i < 6; i++) {
    const cy = 92 + i * 34, cx = ((i * 317 + 140) % W);
    const cloud = ctx.createRadialGradient(cx, cy, 6, cx, cy, 150);
    cloud.addColorStop(0, 'rgba(255,250,230,0.34)');
    cloud.addColorStop(1, 'rgba(255,250,230,0)');
    ctx.fillStyle = cloud;
    ctx.save(); ctx.translate(cx, cy); ctx.scale(1, 0.24);
    ctx.beginPath(); ctx.arc(0, 0, 150, 0, Math.PI * 2); ctx.fill(); ctx.restore();
  }
  // sun with halo + slow rays
  const sunX = 66, sunY = 96;
  ctx.save(); ctx.translate(sunX, sunY); ctx.rotate(t * 0.02);
  for (let i = 0; i < 8; i++) {
    ctx.rotate(Math.PI / 4);
    poly(ctx, [[44, -9], [196, 0], [44, 9]], 'rgba(255,226,140,0.13)');
  }
  ctx.restore();
  const halo = ctx.createRadialGradient(sunX, sunY, 10, sunX, sunY, 220);
  halo.addColorStop(0, 'rgba(255,240,180,0.98)');
  halo.addColorStop(0.3, 'rgba(255,214,110,0.5)');
  halo.addColorStop(1, 'rgba(255,214,110,0)');
  ctx.fillStyle = halo;
  ctx.fillRect(sunX - 230, sunY - 230, 460, 460);
  ellipse(ctx, sunX, sunY, 36, 36, 'rgba(255,223,126,0.9)');
  ellipse(ctx, sunX, sunY, 27, 27, '#fff6cf');
  // layered mesa silhouettes with gold rim light: three depths of desert
  const mesa = (pts, fill, rim) => {
    poly(ctx, pts, fill);
    ctx.beginPath();
    ctx.moveTo(pts[1][0], pts[1][1]);
    for (let i = 2; i < pts.length - 1; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.strokeStyle = rim; ctx.stroke();
  };
  mesa([[262, 438], [318, 286], [462, 278], [524, 438]], 'rgba(30,96,110,0.55)', 'rgba(255,226,140,0.8)');
  mesa([[688, 442], [756, 296], [922, 288], [980, 442]], 'rgba(30,96,110,0.48)', 'rgba(255,226,140,0.75)');
  mesa([[1012, 446], [1072, 318], [1224, 312], [1280, 446]], 'rgba(140,82,36,0.55)', 'rgba(255,214,110,0.85)');
  mesa([[104, 446], [160, 330], [288, 324], [330, 446]], 'rgba(140,82,36,0.48)', 'rgba(255,214,110,0.8)');
  // strata lines on the near mesas
  ctx.strokeStyle = 'rgba(90,50,16,0.28)'; ctx.lineWidth = 4;
  [[1048, 392, 1248, 386], [146, 400, 300, 394], [330, 372, 500, 366]].forEach(([a, b, c, d]) => {
    ctx.beginPath(); ctx.moveTo(a, b); ctx.lineTo(c, d); ctx.stroke();
  });
  // far dunes
  ctx.beginPath();
  ctx.moveTo(0, 430);
  ctx.bezierCurveTo(220, 330, 420, 470, 660, 400);
  ctx.bezierCurveTo(900, 330, 1080, 450, W, 390);
  ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath();
  const far = ctx.createLinearGradient(0, 330, 0, 560);
  far.addColorStop(0, '#f6dc9e'); far.addColorStop(0.55, '#eec27c'); far.addColorStop(1, '#dd9f4c');
  ctx.fillStyle = far; ctx.fill();
  // painted slip-face shadow under the far crest
  ctx.beginPath();
  ctx.moveTo(0, 462);
  ctx.bezierCurveTo(220, 362, 420, 500, 660, 432);
  ctx.bezierCurveTo(900, 362, 1080, 482, W, 422);
  ctx.lineTo(W, 470);
  ctx.bezierCurveTo(1080, 528, 900, 408, 660, 478);
  ctx.bezierCurveTo(420, 546, 220, 408, 0, 508);
  ctx.closePath();
  ctx.fillStyle = 'rgba(168,102,34,0.30)'; ctx.fill();
  // distant birds, two strokes each, clear of the stage
  ctx.strokeStyle = 'rgba(43,26,8,0.45)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
  [[330, 150], [392, 128], [452, 158], [905, 138], [962, 116]].forEach(([bx, by], i) => {
    const flap = Math.sin(t * 2.2 + i * 1.7) * 3;
    ctx.beginPath();
    ctx.moveTo(bx - 13, by + flap); ctx.quadraticCurveTo(bx - 4, by - 6, bx, by);
    ctx.quadraticCurveTo(bx + 4, by - 6, bx + 13, by + flap);
    ctx.stroke();
  });
  // mid dune ridge with a lit crest
  ctx.beginPath();
  ctx.moveTo(0, 520);
  ctx.bezierCurveTo(300, 430, 560, 560, 860, 490);
  ctx.bezierCurveTo(1050, 445, 1180, 520, W, 495);
  ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath();
  const mid = ctx.createLinearGradient(0, 430, 0, 640);
  mid.addColorStop(0, '#f0c475'); mid.addColorStop(1, '#cf8a34');
  ctx.fillStyle = mid; ctx.fill();
  ctx.beginPath();
  ctx.moveTo(0, 520);
  ctx.bezierCurveTo(300, 430, 560, 560, 860, 490);
  ctx.bezierCurveTo(1050, 445, 1180, 520, W, 495);
  ctx.lineWidth = 7; ctx.strokeStyle = '#f7d794'; ctx.stroke();
  // foreground sand stage
  const ground = ctx.createLinearGradient(0, 540, 0, H);
  ground.addColorStop(0, '#f0c475');
  ground.addColorStop(1, '#d99a3f');
  ctx.fillStyle = ground;
  ctx.fillRect(0, 548, W, H - 548);
  // distant ruined arch + mesas: depth behind the stage, clear of actors
  poly(ctx, [[1080, 402], [1110, 318], [1210, 318], [1246, 402]], 'rgba(146,90,40,0.40)');
  poly(ctx, [[150, 420], [182, 348], [258, 348], [286, 420]], 'rgba(146,90,40,0.34)');
  // broken ruin columns on the far ridge, centre distance
  poly(ctx, [[452, 408], [462, 356], [478, 356], [484, 408]], 'rgba(146,90,40,0.30)');
  poly(ctx, [[512, 408], [520, 372], [534, 372], [540, 408]], 'rgba(146,90,40,0.26)');
  // dune shadow bands (lit crest, shaded slip face)
  ctx.beginPath();
  ctx.moveTo(0, 574);
  ctx.bezierCurveTo(320, 500, 620, 606, 920, 548);
  ctx.bezierCurveTo(1080, 518, 1190, 556, W, 540);
  ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath();
  ctx.fillStyle = 'rgba(160,96,30,0.30)'; ctx.fill();
  // deterministic sand grain: dark + lit specks, painterly texture
  for (let i = 0; i < 260; i++) {
    const sx = (i * 173 + 41) % W, sy = 440 + ((i * 97 + 13) % 344);
    ctx.fillStyle = i % 3 ? 'rgba(122,74,22,0.26)' : 'rgba(255,240,200,0.4)';
    ctx.fillRect(sx, sy, 5, 2);
  }
  // drifting gold dust sparkles in the air (static positions, twinkling)
  for (let i = 0; i < 46; i++) {
    const sx = (i * 211 + 67) % W, sy = 120 + ((i * 131) % 380);
    const tw = 0.25 + 0.55 * Math.abs(Math.sin(t * 1.6 + i * 1.9));
    ellipse(ctx, sx, sy, 2.6, 2.6, `rgba(255,226,140,${tw.toFixed(2)})`);
  }
  // palms fully inside the frame
  drawPalm(ctx, 84, 556, 158, -1, t);
  drawPalm(ctx, 1204, 556, 168, 1, t + 2);
  // cinematic vignette for poster depth
  const vig = ctx.createRadialGradient(640, 370, 400, 640, 400, 880);
  vig.addColorStop(0, 'rgba(43,26,8,0)');
  vig.addColorStop(0.75, 'rgba(43,26,8,0.08)');
  vig.addColorStop(1, 'rgba(43,26,8,0.34)');
  ctx.fillStyle = vig; ctx.fillRect(0, 0, W, H);
  // wind-blown sand streaks
  ctx.strokeStyle = 'rgba(255,240,200,0.5)';
  ctx.lineWidth = 3;
  for (let i = 0; i < 7; i++) {
    const y = 180 + i * 52;
    const x = ((t * 90 + i * 230) % (W + 260)) - 130;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 74, y - 7); ctx.stroke();
  }
}

function drawPalm(ctx, x, y, h, dir, t) {
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.quadraticCurveTo(x + dir * 16, y - h * 0.6, x + dir * 34, y - h);
  ctx.lineWidth = 16; ctx.lineCap = 'round'; ctx.strokeStyle = '#6e421c';
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x - dir * 4, y);
  ctx.quadraticCurveTo(x + dir * 12, y - h * 0.6, x + dir * 30, y - h);
  ctx.lineWidth = 7; ctx.strokeStyle = '#a86f36';
  ctx.stroke();
  const tx = x + dir * 34, ty = y - h;
  for (let i = 0; i < 7; i++) {
    const a = Math.PI * (0.08 + i * 0.15) + Math.sin(t * 0.9 + i) * 0.03;
    const ex = tx + Math.cos(a) * 70 * (i < 3 ? -1 : 1);
    const ey = ty - Math.sin(a) * 46 + 36;
    ctx.beginPath();
    ctx.moveTo(tx, ty);
    ctx.quadraticCurveTo(tx + (ex - tx) * 0.55, ty - 42, ex, ey);
    ctx.lineWidth = 11; ctx.strokeStyle = i % 2 ? '#147a4e' : '#1e9e6a';
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(tx, ty - 3);
    ctx.quadraticCurveTo(tx + (ex - tx) * 0.55, ty - 45, ex, ey - 3);
    ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(140,230,170,0.75)';
    ctx.stroke();
  }
  ellipse(ctx, tx - 10, ty + 12, 11, 13, '#935116');
  ellipse(ctx, tx + 12, ty + 14, 11, 13, '#a85f1c');
}

// ---- hero -----------------------------------------------------------------
// The nomad: teal cloak, cream turban with a gold pin, red scarf, staff
// raised mid-cast, satchel of cards at the hip. Drawn ~240px tall on stage.
export function drawHero(ctx, x, y, w, h, t = 0, hurt = 0) {
  const cx = x + w / 2;
  const bob = Math.sin(t * 2.1) * 4;
  const groundY = y + h;
  ellipse(ctx, cx, groundY - 6, w * 0.42, 17, 'rgba(100,58,16,0.48)');
  const top = y + bob;
  // cloak, flaring to the sand
  ctx.beginPath();
  ctx.moveTo(cx - 34, top + 92);
  ctx.bezierCurveTo(cx - 92, top + 170, cx - 104, groundY - 44, cx - 88, groundY - 8);
  ctx.lineTo(cx + 84, groundY - 8);
  ctx.bezierCurveTo(cx + 96, groundY - 70, cx + 66, top + 150, cx + 36, top + 92);
  ctx.closePath();
  const cloak = ctx.createLinearGradient(cx - 90, top, cx + 90, groundY);
  cloak.addColorStop(0, hurt > 0.4 ? '#e74c3c' : '#1a9e83');
  cloak.addColorStop(0.55, hurt > 0.4 ? '#c0392b' : '#0f7260');
  cloak.addColorStop(1, '#083f33');
  ctx.fillStyle = cloak; ctx.fill();
  ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(6,46,38,0.85)'; ctx.stroke();
  // cloak folds + gold rim light down the sun side
  ctx.lineCap = 'round';
  [-52, -18, 22, 54].forEach((off, i) => {
    ctx.beginPath();
    ctx.moveTo(cx + off * 0.5, top + 150);
    ctx.quadraticCurveTo(cx + off, top + 230, cx + off * 1.25, groundY - 34);
    ctx.lineWidth = 6;
    ctx.strokeStyle = i % 2 ? 'rgba(255,226,140,0.20)' : 'rgba(4,36,28,0.35)';
    ctx.stroke();
  });
  ctx.beginPath();
  ctx.moveTo(cx + 36, top + 92);
  ctx.bezierCurveTo(cx + 66, top + 150, cx + 96, groundY - 70, cx + 84, groundY - 8);
  ctx.lineWidth = 7; ctx.strokeStyle = 'rgba(255,214,110,0.75)'; ctx.stroke();
  // cloak trim + belt
  ctx.beginPath();
  ctx.moveTo(cx - 88, groundY - 26); ctx.lineTo(cx + 84, groundY - 26);
  ctx.lineWidth = 9; ctx.strokeStyle = '#d4a017'; ctx.stroke();
  ctx.fillStyle = '#7a4a16';
  ctx.fillRect(cx - 52, top + 168, 104, 17);
  ellipse(ctx, cx, top + 176, 13, 11, '#f1c40f');
  // satchel of cards
  rr(ctx, cx + 44, top + 182, 46, 52, 8);
  ctx.fillStyle = '#935116'; ctx.fill();
  rr(ctx, cx + 52, top + 168, 30, 40, 4);
  ctx.fillStyle = '#fdf6e3'; ctx.fill();
  ctx.strokeStyle = '#d4a017'; ctx.lineWidth = 3; ctx.stroke();
  // raised staff arm (right)
  limb(ctx, cx + 34, top + 112, cx + 88, top + 58, 21, '#0e6e5c');
  ellipse(ctx, cx + 90, top + 54, 13, 13, '#c98a5a');
  limb(ctx, cx + 92, top + 118, cx + 104, top - 34, 9, '#7a4a16');
  const staffGlow = ctx.createRadialGradient(cx + 105, top - 44, 4, cx + 105, top - 44, 52);
  staffGlow.addColorStop(0, 'rgba(255,240,180,0.85)');
  staffGlow.addColorStop(1, 'rgba(255,214,110,0)');
  ctx.fillStyle = staffGlow;
  ctx.fillRect(cx + 50, top - 100, 110, 110);
  ellipse(ctx, cx + 105, top - 44, 18, 18, '#f1c40f');
  ellipse(ctx, cx + 100, top - 50, 10, 10, '#fff3c4');
  ellipse(ctx, cx + 112, top - 38, 6, 6, 'rgba(185,119,14,0.7)');
  // left arm out, palm open over the pits
  limb(ctx, cx - 36, top + 114, cx - 92, top + 140, 21, '#0e6e5c');
  ellipse(ctx, cx - 96, top + 142, 13, 13, '#c98a5a');
  // scarf tails in the wind
  ctx.beginPath();
  ctx.moveTo(cx - 30, top + 84);
  ctx.bezierCurveTo(cx - 96, top + 70 + Math.sin(t * 3) * 8, cx - 118, top + 112, cx - 104, top + 148);
  ctx.bezierCurveTo(cx - 70, top + 128, cx - 44, top + 116, cx - 26, top + 104);
  ctx.closePath();
  const scarf = ctx.createLinearGradient(cx - 118, top + 70, cx - 26, top + 148);
  scarf.addColorStop(0, '#e74c3c'); scarf.addColorStop(1, '#922b21');
  ctx.fillStyle = scarf; ctx.fill();
  ctx.beginPath();
  ctx.moveTo(cx - 30, top + 84);
  ctx.bezierCurveTo(cx - 96, top + 70 + Math.sin(t * 3) * 8, cx - 118, top + 112, cx - 104, top + 148);
  ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(255,214,110,0.8)'; ctx.stroke();
  // head + turban, shaded
  ellipse(ctx, cx, top + 58, 34, 38, '#c98a5a');
  ellipse(ctx, cx + 16, top + 66, 17, 28, 'rgba(122,74,22,0.35)');
  ellipse(ctx, cx - 14, top + 50, 13, 18, 'rgba(255,226,180,0.5)');
  ctx.beginPath();
  ctx.ellipse(cx, top + 34, 46, 30, 0, Math.PI, Math.PI * 2);
  const turban = ctx.createLinearGradient(cx - 46, top, cx + 46, top + 48);
  turban.addColorStop(0, '#fffaf0'); turban.addColorStop(1, '#e8d3a0');
  ctx.fillStyle = turban; ctx.fill();
  ctx.strokeStyle = 'rgba(185,150,80,0.7)'; ctx.lineWidth = 4;
  [-24, 0, 24].forEach((off) => {
    ctx.beginPath();
    ctx.moveTo(cx + off - 12, top + 34);
    ctx.quadraticCurveTo(cx + off, top + 8, cx + off + 14, top + 32);
    ctx.stroke();
  });
  rr(ctx, cx - 48, top + 26, 96, 22, 11);
  ctx.fillStyle = '#f5e6c4'; ctx.fill();
  ctx.strokeStyle = 'rgba(185,150,80,0.8)'; ctx.lineWidth = 3; ctx.stroke();
  ellipse(ctx, cx + 30, top + 20, 12, 12, '#d4a017');
  ellipse(ctx, cx + 30, top + 20, 6, 6, '#1abc9c');
  // eyes, determined
  ellipse(ctx, cx - 13, top + 60, 4.5, 6, '#2b1a08');
  ellipse(ctx, cx + 14, top + 60, 4.5, 6, '#2b1a08');
  limb(ctx, cx - 22, top + 48, cx - 5, top + 52, 5, '#2b1a08');
  limb(ctx, cx + 23, top + 48, cx + 6, top + 52, 5, '#2b1a08');
  // painterly hatch strokes across the cloak cloth
  ctx.lineCap = 'round';
  for (let i = 0; i < 16; i++) {
    const hx = cx - 72 + (i % 8) * 20, hy = top + 196 + Math.floor(i / 8) * 44 + (i % 3) * 9;
    ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(hx + 13, hy - 7);
    ctx.lineWidth = 4;
    ctx.strokeStyle = i % 2 ? 'rgba(255,226,140,0.16)' : 'rgba(4,36,28,0.28)';
    ctx.stroke();
  }
  // embroidered hem: gold diamonds marching along the cloak edge
  for (let i = 0; i < 7; i++) {
    const dx = cx - 66 + i * 22, dy = groundY - 44;
    poly(ctx, [[dx, dy - 9], [dx + 8, dy], [dx, dy + 9], [dx - 8, dy]], '#f1c40f');
    ellipse(ctx, dx, dy, 2.6, 2.6, '#922b21');
  }
  // diagonal sash + chest medallion: the nomad's rank, readable at 300px
  ctx.beginPath();
  ctx.moveTo(cx - 44, top + 108); ctx.lineTo(cx + 40, top + 168);
  ctx.lineWidth = 17; ctx.lineCap = 'round'; ctx.strokeStyle = '#922b21'; ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(cx - 44, top + 108); ctx.lineTo(cx + 40, top + 168);
  ctx.lineWidth = 5; ctx.strokeStyle = '#f1c40f'; ctx.stroke();
  ellipse(ctx, cx - 2, top + 138, 17, 17, '#d4a017');
  ellipse(ctx, cx - 2, top + 138, 11, 11, '#148f7a');
  ellipse(ctx, cx - 5, top + 134, 4, 4, '#fff3c4');
  // gold sleeve cuffs
  ellipse(ctx, cx + 76, top + 68, 15, 15, '#d4a017');
  ellipse(ctx, cx - 80, top + 134, 15, 15, '#d4a017');
  // boots peeking under the hem
  ellipse(ctx, cx - 42, groundY - 8, 24, 11, '#5d3410');
  ellipse(ctx, cx + 40, groundY - 8, 24, 11, '#5d3410');
  // turban feather + jewel chain
  ctx.beginPath();
  ctx.moveTo(cx + 34, top + 14);
  ctx.bezierCurveTo(cx + 50, top - 18, cx + 42, top - 38, cx + 30, top - 42);
  ctx.bezierCurveTo(cx + 30, top - 30, cx + 26, top - 6, cx + 22, top + 16);
  ctx.closePath();
  ctx.fillStyle = '#148f7a'; ctx.fill();
  ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(255,214,110,0.85)'; ctx.stroke();
  for (let i = 0; i < 5; i++) ellipse(ctx, cx - 28 + i * 14, top + 40 + Math.sin(i * 1.2) * 3, 3.4, 3.4, '#f1c40f');
  // face: nose, grin, cheek — a person, not a mask
  limb(ctx, cx + 1, top + 62, cx - 3, top + 74, 4, 'rgba(122,74,22,0.8)');
  ctx.beginPath();
  ctx.arc(cx + 2, top + 76, 11, 0.15 * Math.PI, 0.8 * Math.PI);
  ctx.lineWidth = 4.5; ctx.lineCap = 'round'; ctx.strokeStyle = '#5d3410'; ctx.stroke();
  ellipse(ctx, cx - 24, top + 74, 8, 6, 'rgba(231,76,60,0.35)');
  ellipse(ctx, cx - 34, top + 62, 7, 10, '#c98a5a');
  ellipse(ctx, cx - 34, top + 76, 4, 6, '#f1c40f');
  // staff crystal facets + orbiting sparkles
  poly(ctx, [[cx + 105, top - 62], [cx + 118, top - 44], [cx + 105, top - 28], [cx + 96, top - 44]], 'rgba(255,243,196,0.85)');
  for (let i = 0; i < 4; i++) {
    const a = t * 2.4 + i * 1.57;
    ellipse(ctx, cx + 105 + Math.cos(a) * 34, top - 44 + Math.sin(a) * 20, 3.6, 3.6, '#ffe28c');
  }
  // beard shadow
  ctx.beginPath();
  ctx.ellipse(cx, top + 84, 24, 15, 0, 0, Math.PI);
  ctx.fillStyle = 'rgba(43,26,8,0.55)'; ctx.fill();
}

// ---- card face ------------------------------------------------------------
// Drawn at any size; type scales with width so a 190px hand card carries a
// 30px name and 24px effect text, and a 250px draft card reads even bigger.
export function drawCard(ctx, x, y, w, h, inst, opts = {}) {
  const def = CARDS[inst.defId];
  const depth = opts.depth || 1;
  const scale = w / 190;
  const rarityColor = RARITY_COLORS[def.rarity];
  ctx.save();
  if (opts.dim) ctx.globalAlpha = 0.55;
  if (opts.glow) {
    ctx.shadowColor = depth >= 3 ? '#f1c40f' : '#ffffff';
    ctx.shadowBlur = 26;
  } else {
    ctx.shadowColor = 'rgba(43,26,8,0.35)';
    ctx.shadowBlur = 12; ctx.shadowOffsetY = 6;
  }
  rr(ctx, x, y, w, h, 16 * scale);
  const face = ctx.createLinearGradient(x, y, x, y + h);
  face.addColorStop(0, '#fffaf0');
  face.addColorStop(1, depth >= 3 ? '#fdeec0' : '#f7e8c8');
  ctx.fillStyle = face; ctx.fill();
  ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
  ctx.lineWidth = (def.rarity === 2 ? 7 : 5) * scale;
  ctx.strokeStyle = depth >= 3 ? '#d4a017' : rarityColor;
  ctx.stroke();
  // header band in archetype colour, shaded with a gold rule under it
  ctx.save();
  rr(ctx, x, y, w, h, 16 * scale); ctx.clip();
  const head = ctx.createLinearGradient(x, y, x, y + 58 * scale);
  head.addColorStop(0, def.color);
  head.addColorStop(1, 'rgba(27,38,49,0.55)');
  ctx.fillStyle = def.color; ctx.fillRect(x, y, w, 58 * scale);
  ctx.fillStyle = head; ctx.fillRect(x, y, w, 58 * scale);
  ctx.fillStyle = 'rgba(255,255,255,0.22)'; ctx.fillRect(x, y, w, 9 * scale);
  ctx.fillStyle = '#d4a017'; ctx.fillRect(x, y + 58 * scale, w, 4 * scale);
  // parchment grain on the face
  for (let i = 0; i < 26; i++) {
    ctx.fillStyle = i % 2 ? 'rgba(185,150,80,0.16)' : 'rgba(255,255,255,0.35)';
    ctx.fillRect(x + ((i * 67) % Math.max(20, w - 16)), y + 70 * scale + ((i * 53) % Math.max(20, h - 90 * scale)), 4 * scale, 2 * scale);
  }
  // foil shine for rare / gilded faces
  if (def.rarity === 2 || depth >= 3) {
    const foil = ctx.createLinearGradient(x, y + h, x + w, y);
    foil.addColorStop(0.32, 'rgba(255,214,110,0)');
    foil.addColorStop(0.5, 'rgba(255,240,180,0.38)');
    foil.addColorStop(0.68, 'rgba(255,214,110,0)');
    ctx.fillStyle = foil; ctx.fillRect(x, y, w, h);
  }
  ctx.restore();
  // inner frame line
  rr(ctx, x + 6 * scale, y + 6 * scale, w - 12 * scale, h - 12 * scale, 12 * scale);
  ctx.lineWidth = 2 * scale; ctx.strokeStyle = 'rgba(185,150,80,0.55)'; ctx.stroke();
  // name, wrapped to two lines max at 30px
  const name = def.name + (inst.up ? '+' : '');
  ctx.font = `800 ${30 * scale}px "Trebuchet MS", sans-serif`;
  const words = name.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const trial = line ? `${line} ${word}` : word;
    if (ctx.measureText(trial).width > w - 64 * scale && line) {
      lines.push(line); line = word;
    } else line = trial;
  }
  lines.push(line);
  const shown = lines.length > 2 ? [lines[0], lines.slice(1).join(' ')] : lines;
  shown.forEach((ln, i) => {
    let size = (shown.length > 1 ? 26 : 30) * scale;
    ctx.font = `800 ${size}px "Trebuchet MS", sans-serif`;
    while (ctx.measureText(ln).width > w - 80 * scale && size > 15 * scale) {
      size -= 1.5 * scale;
      ctx.font = `800 ${size}px "Trebuchet MS", sans-serif`;
    }
    text(ctx, ln, x + w / 2 + 22 * scale, y + (shown.length > 1 ? 18 + i * 27 : 30) * scale,
      size, '#ffffff');
  });
  // cost orb
  ellipse(ctx, x + 27 * scale, y + 27 * scale, 24 * scale, 24 * scale, '#1b2631');
  ellipse(ctx, x + 27 * scale, y + 27 * scale, 24 * scale, 24 * scale, 'transparent');
  ctx.beginPath(); ctx.arc(x + 27 * scale, y + 27 * scale, 24 * scale, 0, Math.PI * 2);
  ctx.lineWidth = 4 * scale; ctx.strokeStyle = '#f1c40f'; ctx.stroke();
  text(ctx, String(def.cost), x + 27 * scale, y + 28 * scale, 34 * scale, '#ffffff');
  // art window: a full painted scene per archetype — sky, sun, mesa,
  // dunes, and the archetype's own silhouette standing in it. Wide window,
  // big motif: the card reads as an illustration, not an icon on parchment.
  const aw2 = w - 26 * scale, ah2 = 74 * scale;
  const ax = x + 13 * scale, ay = y + 66 * scale, acx = x + w / 2, acy = ay + ah2 / 2;
  ctx.save();
  rr(ctx, ax, ay, aw2, ah2, 12 * scale); ctx.clip();
  const scene = ctx.createLinearGradient(ax, ay, ax, ay + ah2);
  scene.addColorStop(0, def.color);
  scene.addColorStop(0.58, '#f7df9e');
  scene.addColorStop(1, '#dd9f4c');
  ctx.fillStyle = scene; ctx.fillRect(ax, ay, aw2, ah2);
  ellipse(ctx, ax + aw2 - 30 * scale, ay + 20 * scale, 17 * scale, 17 * scale, 'rgba(255,226,140,0.45)');
  ellipse(ctx, ax + aw2 - 30 * scale, ay + 20 * scale, 11 * scale, 11 * scale, '#fff3c4');
  poly(ctx, [[ax, ay + ah2 * 0.72], [ax + 26 * scale, ay + ah2 * 0.34],
    [ax + 58 * scale, ay + ah2 * 0.34], [ax + 76 * scale, ay + ah2 * 0.72]], 'rgba(38,90,100,0.55)');
  poly(ctx, [[ax + aw2, ay + ah2 * 0.78], [ax + aw2 - 34 * scale, ay + ah2 * 0.44],
    [ax + aw2 - 8 * scale, ay + ah2 * 0.44], [ax + aw2, ay + ah2 * 0.6]], 'rgba(146,90,40,0.5)');
  ctx.beginPath();
  ctx.moveTo(ax, ay + ah2 * 0.8);
  ctx.bezierCurveTo(ax + aw2 * 0.3, ay + ah2 * 0.58, ax + aw2 * 0.62, ay + ah2 * 0.96, ax + aw2, ay + ah2 * 0.74);
  ctx.lineTo(ax + aw2, ay + ah2); ctx.lineTo(ax, ay + ah2); ctx.closePath();
  ctx.fillStyle = 'rgba(201,138,58,0.95)'; ctx.fill();
  ctx.beginPath();
  ctx.moveTo(ax, ay + ah2 * 0.8);
  ctx.bezierCurveTo(ax + aw2 * 0.3, ay + ah2 * 0.58, ax + aw2 * 0.62, ay + ah2 * 0.96, ax + aw2, ay + ah2 * 0.74);
  ctx.lineWidth = 3 * scale; ctx.strokeStyle = '#f7d794'; ctx.stroke();
  // archetype silhouette, dark against the lit scene, gold-rimmed
  ctx.save();
  ctx.shadowColor = 'rgba(43,26,8,0.65)'; ctx.shadowBlur = 5 * scale; ctx.shadowOffsetY = 3 * scale;
  drawIcon(ctx, def.icon, acx, acy - 3 * scale, 66 * scale, '#fdf6e3');
  ctx.restore();
  drawIcon(ctx, def.icon, acx, acy - 5 * scale, 60 * scale, def.color);
  // foreground grain + vignette inside the window
  for (let gi = 0; gi < 14; gi++) {
    ctx.fillStyle = gi % 2 ? 'rgba(122,74,22,0.3)' : 'rgba(255,240,200,0.5)';
    ctx.fillRect(ax + ((gi * 47) % Math.max(20, aw2 - 10)), ay + ah2 - 6 * scale - ((gi * 29) % 16) * scale, 4 * scale, 2 * scale);
  }
  ctx.restore();
  rr(ctx, ax, ay, aw2, ah2, 12 * scale);
  ctx.lineWidth = 4 * scale; ctx.strokeStyle = '#d4a017'; ctx.stroke();
  poly(ctx, [[x + w - 24 * scale, y + 70 * scale], [x + w - 12 * scale, y + 84 * scale],
    [x + w - 24 * scale, y + 98 * scale], [x + w - 36 * scale, y + 84 * scale]], rarityColor);
  // synergy tag: what this card combos with, in place of epithet filler
  // (the name already carries the epithet word).
  const tag = synergyTag(def);
  let tagSize = 20 * scale;
  ctx.font = `800 ${tagSize}px "Trebuchet MS", sans-serif`;
  while (ctx.measureText(tag).width > w - 18 * scale && tagSize > 13 * scale) {
    tagSize -= 1 * scale;
    ctx.font = `800 ${tagSize}px "Trebuchet MS", sans-serif`;
  }
  text(ctx, tag, x + w / 2, y + 156 * scale, tagSize, def.color);
  // effect text at 24-26px, wrapped
  const body = cardText(def, depth, inst.up);
  ctx.font = `700 ${25 * scale}px "Trebuchet MS", sans-serif`;
  const bodyWords = body.split(' ');
  const bodyLines = [];
  let bl = '';
  for (const word of bodyWords) {
    const trial = bl ? `${bl} ${word}` : word;
    if (ctx.measureText(trial).width > w - 26 * scale && bl) {
      bodyLines.push(bl); bl = word;
    } else bl = trial;
  }
  bodyLines.push(bl);
  bodyLines.slice(0, 3).forEach((ln, i) => {
    text(ctx, ln, x + w / 2, y + (182 + i * 27) * scale, 25 * scale, '#2b1a08');
  });
  // depth pips when buried
  if (opts.showDepth) {
    for (let i = 0; i < 3; i++) {
      ellipse(ctx, x + w / 2 + (i - 1) * 30 * scale, y + h - 20 * scale,
        10 * scale, 10 * scale, i < depth ? '#d4a017' : 'rgba(43,26,8,0.25)');
    }
  }
  ctx.restore();
  return cardValues(def, { up: inst.up, depth });
}
