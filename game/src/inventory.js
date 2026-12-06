// The inventory strip: what Wren is carrying, and which piece is in her hand.
import { PAL } from './config.js';

const STRIP = { x: 1004, y: 600, w: 248, h: 96 };

/** Which carried item sits under the pointer, if any. */
export function inventoryHit(x, y) {
  for (let i = 0; i < 2; i++) {
    const ix = STRIP.x + 18 + i * 100;
    const iy = STRIP.y + 30;
    if (x >= ix && x <= ix + 84 && y >= iy && y <= iy + 44) return i === 0 ? 'oil' : 'wick';
  }
  return null;
}

/** Draw the strip with one slot per carried item; the held item glows. */
export function drawInventory(ctx, items, held) {
  ctx.save();
  ctx.fillStyle = 'rgba(9,13,17,0.86)';
  ctx.fillRect(STRIP.x, STRIP.y, STRIP.w, STRIP.h);
  ctx.strokeStyle = 'rgba(246,214,150,0.35)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(STRIP.x + 0.75, STRIP.y + 0.75, STRIP.w - 1.5, STRIP.h - 1.5);
  ctx.fillStyle = 'rgba(250,226,170,0.85)';
  ctx.font = '700 12px Georgia, serif';
  ctx.fillText('CARRIED', STRIP.x + 16, STRIP.y + 20);

  items.forEach((item, i) => {
    const x = STRIP.x + 18 + i * 100;
    const y = STRIP.y + 30;
    const on = item.id === held;
    ctx.fillStyle = on ? 'rgba(246,214,150,0.16)' : 'rgba(255,255,255,0.05)';
    ctx.fillRect(x, y, 84, 44);
    ctx.strokeStyle = on ? 'rgba(255,232,180,0.9)' : 'rgba(232,221,200,0.25)';
    ctx.lineWidth = on ? 2 : 1;
    ctx.strokeRect(x + 0.5, y + 0.5, 83, 43);
    drawIcon(ctx, item.icon, x + 42, y + 22);
    ctx.fillStyle = on ? '#fdf0d2' : 'rgba(232,221,200,0.9)';
    ctx.font = '700 13px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(item.label, x + 42, STRIP.y + STRIP.h - 4);
    ctx.textAlign = 'left';
  });
  ctx.restore();
}

function drawIcon(ctx, icon, x, y) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1.3, 1.3);
  if (icon === 'oil') {
    // Tin of oil with a spout.
    ctx.fillStyle = '#6f7c84';
    ctx.beginPath();
    ctx.roundRect(-13, -12, 26, 24, 3);
    ctx.fill();
    ctx.fillStyle = '#8d9aa2';
    ctx.beginPath();
    ctx.roundRect(-13, -12, 26, 10, 3);
    ctx.fill();
    ctx.fillStyle = '#5b666d';
    ctx.beginPath();
    ctx.moveTo(-2, -12);
    ctx.lineTo(12, -18);
    ctx.lineTo(13, -14);
    ctx.lineTo(0, -9);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#3a4247';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-8, 12);
    ctx.lineTo(8, 12);
    ctx.stroke();
  } else {
    // A coil of wick.
    ctx.strokeStyle = '#d9cba6';
    ctx.lineWidth = 3;
    ctx.beginPath();
    for (let i = 0; i < 26; i++) {
      const a = (i / 26) * Math.PI * 4;
      const r = 4 + i * 0.34;
      const px = Math.cos(a) * r;
      const py = Math.sin(a) * r * 0.9;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
    ctx.strokeStyle = 'rgba(120,100,70,0.8)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(13, 2);
    ctx.lineTo(18, 9);
    ctx.stroke();
  }
  ctx.restore();
}
