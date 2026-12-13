// icons.js — the flat icon set: card archetypes, intents, charms, map nodes.
import { ellipse, poly, limb, rr, text } from './art.js';

// ---- icons ----------------------------------------------------------------
export function drawIcon(ctx, name, x, y, size, color) {
  const s = size / 40;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  switch (name) {
    case 'sword':
      limb(ctx, -12, 14, 12, -14, 7, color);
      poly(ctx, [[8, -18], [18, -18], [14, -6]], color);
      limb(ctx, -16, 6, -6, 16, 6, color);
      break;
    case 'shield':
      ctx.beginPath();
      ctx.moveTo(0, -18); ctx.lineTo(15, -12); ctx.lineTo(15, 4);
      ctx.quadraticCurveTo(15, 16, 0, 20);
      ctx.quadraticCurveTo(-15, 16, -15, 4);
      ctx.lineTo(-15, -12); ctx.closePath();
      ctx.fillStyle = color; ctx.fill();
      break;
    case 'fang':
      poly(ctx, [[-13, -16], [13, -16], [2, 18], [-4, 18]], color);
      break;
    case 'arrows':
      for (const dx of [-11, 0, 11]) {
        limb(ctx, dx, 16, dx, -10, 5, color);
        poly(ctx, [[dx - 7, -8], [dx + 7, -8], [dx, -19]], color);
      }
      break;
    case 'drop':
      ctx.beginPath();
      ctx.moveTo(0, -19);
      ctx.bezierCurveTo(13, -2, 15, 6, 15, 10);
      ctx.arc(0, 10, 15, 0, Math.PI);
      ctx.bezierCurveTo(-15, 6, -13, -2, 0, -19);
      ctx.fillStyle = color; ctx.fill();
      break;
    case 'flame':
      ctx.beginPath();
      ctx.moveTo(0, -20);
      ctx.bezierCurveTo(14, -6, 17, 4, 12, 13);
      ctx.arc(0, 8, 13, 0.2, Math.PI - 0.2);
      ctx.bezierCurveTo(-14, 2, -8, -8, 0, -20);
      ctx.fillStyle = color; ctx.fill();
      ellipse(ctx, 0, 9, 6, 8, 'rgba(255,243,196,0.9)');
      break;
    case 'eye':
      ctx.beginPath();
      ctx.moveTo(-19, 0);
      ctx.quadraticCurveTo(0, -17, 19, 0);
      ctx.quadraticCurveTo(0, 17, -19, 0);
      ctx.fillStyle = color; ctx.fill();
      ellipse(ctx, 0, 0, 7, 7, '#fdf6e3');
      ellipse(ctx, 0, 0, 3.5, 3.5, '#1b2631');
      break;
    case 'leaf':
      ctx.beginPath();
      ctx.moveTo(-14, 16);
      ctx.quadraticCurveTo(-16, -14, 16, -16);
      ctx.quadraticCurveTo(16, 14, -14, 16);
      ctx.fillStyle = color; ctx.fill();
      limb(ctx, -12, 14, 12, -12, 4, 'rgba(255,255,255,0.65)');
      break;
    case 'crack':
      limb(ctx, -4, -19, 4, -6, 6, color);
      limb(ctx, 4, -6, -7, 4, 6, color);
      limb(ctx, -7, 4, 3, 19, 6, color);
      limb(ctx, 4, -6, 15, -12, 5, color);
      limb(ctx, -7, 4, -17, 10, 5, color);
      break;
    case 'moon':
      ctx.beginPath();
      ctx.arc(2, 0, 17, Math.PI * 0.35, Math.PI * 1.65);
      ctx.quadraticCurveTo(-8, 0, 2, -16);
      ctx.closePath();
      ctx.fillStyle = color; ctx.fill();
      break;
    case 'wave':
      for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.arc(-11 + i * 11, 8 - i * 8, 10, Math.PI, Math.PI * 2);
        ctx.lineWidth = 6; ctx.strokeStyle = color; ctx.stroke();
      }
      break;
    case 'heart':
      ctx.beginPath();
      ctx.moveTo(0, 17);
      ctx.bezierCurveTo(-22, 2, -15, -16, -6, -16);
      ctx.bezierCurveTo(-2, -16, 0, -11, 0, -8);
      ctx.bezierCurveTo(0, -11, 2, -16, 6, -16);
      ctx.bezierCurveTo(15, -16, 22, 2, 0, 17);
      ctx.fillStyle = color; ctx.fill();
      break;
    case 'coin':
      ellipse(ctx, 0, 0, 16, 16, color);
      ellipse(ctx, 0, 0, 11, 11, 'rgba(255,255,255,0.35)');
      text(ctx, 'G', 0, 1, 17, 'rgba(122,74,22,0.9)');
      break;
    case 'spade':
      limb(ctx, 4, -18, -6, 6, 7, color);
      poly(ctx, [[-16, 4], [2, 0], [-4, 19], [-13, 17]], color);
      limb(ctx, -2, -19, 12, -13, 7, color);
      break;
    case 'bell':
      ctx.beginPath();
      ctx.moveTo(-13, 12);
      ctx.quadraticCurveTo(-13, -12, 0, -15);
      ctx.quadraticCurveTo(13, -12, 13, 12);
      ctx.closePath();
      ctx.fillStyle = color; ctx.fill();
      ellipse(ctx, 0, 16, 5, 5, color);
      ellipse(ctx, 0, -17, 4, 4, color);
      break;
    case 'sun':
      ellipse(ctx, 0, 0, 11, 11, color);
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        limb(ctx, Math.cos(a) * 14, Math.sin(a) * 14, Math.cos(a) * 19, Math.sin(a) * 19, 5, color);
      }
      break;
    case 'flask':
      rr(ctx, -5, -19, 10, 8, 2); ctx.fillStyle = color; ctx.fill();
      ctx.beginPath();
      ctx.moveTo(-5, -11); ctx.lineTo(5, -11); ctx.lineTo(14, 12);
      ctx.quadraticCurveTo(14, 18, 7, 18); ctx.lineTo(-7, 18);
      ctx.quadraticCurveTo(-14, 18, -14, 12); ctx.closePath();
      ctx.fillStyle = color; ctx.fill();
      break;
    case 'key':
      ctx.beginPath(); ctx.arc(-8, -8, 9, 0, Math.PI * 2);
      ctx.lineWidth = 6; ctx.strokeStyle = color; ctx.stroke();
      limb(ctx, -2, -2, 15, 15, 6, color);
      limb(ctx, 9, 9, 15, 4, 6, color);
      limb(ctx, 14, 14, 19, 9, 6, color);
      break;
    case 'star':
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const a = -Math.PI / 2 + (i * Math.PI) / 5;
        const r = i % 2 ? 8 : 19;
        const px = Math.cos(a) * r, py = Math.sin(a) * r;
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fillStyle = color; ctx.fill();
      break;
    case 'storm':
      ctx.beginPath();
      ctx.arc(-8, 4, 11, Math.PI * 0.5, Math.PI * 1.5);
      ctx.arc(2, -6, 13, Math.PI, Math.PI * 2);
      ctx.arc(11, 4, 10, Math.PI * 1.5, Math.PI * 0.5);
      ctx.closePath();
      ctx.fillStyle = color; ctx.fill();
      limb(ctx, -14, 15, 12, 15, 5, color);
      break;
    case 'arrow-up':
      poly(ctx, [[-7, 18], [7, 18], [7, -2], [16, -2], [0, -19], [-16, -2], [-7, -2]], color);
      break;
    case 'skull':
      ellipse(ctx, 0, -4, 15, 14, color);
      rr(ctx, -8, 6, 16, 11, 3); ctx.fillStyle = color; ctx.fill();
      ellipse(ctx, -6, -4, 4.5, 5.5, '#1b2631');
      ellipse(ctx, 6, -4, 4.5, 5.5, '#1b2631');
      break;
    case 'tent':
      poly(ctx, [[-19, 16], [0, -18], [19, 16]], color);
      poly(ctx, [[-7, 16], [0, -2], [7, 16]], 'rgba(27,38,49,0.55)');
      break;
    case 'chest':
      rr(ctx, -18, -6, 36, 22, 4); ctx.fillStyle = color; ctx.fill();
      ctx.beginPath(); ctx.arc(0, -6, 18, Math.PI, Math.PI * 2);
      ctx.fillStyle = color; ctx.fill();
      rr(ctx, -4, -8, 8, 12, 2); ctx.fillStyle = '#f1c40f'; ctx.fill();
      break;
    case 'shop':
      poly(ctx, [[-19, -8], [19, -8], [14, -19], [-14, -19]], color);
      rr(ctx, -14, -4, 28, 21, 3); ctx.fillStyle = color; ctx.fill();
      rr(ctx, -6, 4, 12, 13, 2); ctx.fillStyle = 'rgba(253,246,227,0.9)'; ctx.fill();
      break;
    case 'question':
      text(ctx, '?', 0, 1, 38, color);
      break;
    default:
      ellipse(ctx, 0, 0, 13, 13, color);
  }
  ctx.restore();
}

