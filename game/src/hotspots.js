// What can be clicked, where it is, and how a scene says "this one answers back".
// Each act keeps its own list, so the pier can be clicked without shadowing the room.
import { LAY, PIER, PAL } from './config.js';

export const ROOM_HOTSPOTS = [
  { id: 'lamp', label: 'Signal lamp', shape: 'circle', x: LAY.lamp.x, y: LAY.lamp.y, r: 118, glint: true },
  { id: 'plate', label: 'Brass plate', shape: 'rect', x: LAY.plate.x, y: LAY.plate.y, w: LAY.plate.w, h: LAY.plate.h },
  { id: 'stove', label: 'Stove', shape: 'rect', x: LAY.stove.x, y: LAY.stove.y, w: LAY.stove.w, h: LAY.stove.h, glint: true },
  { id: 'ledger', label: 'Ledger', shape: 'rect', x: LAY.ledger.x - 6, y: LAY.ledger.y - 6, w: LAY.ledger.w + 12, h: LAY.ledger.h + 10, glint: true },
  { id: 'chart', label: 'Chart', shape: 'rect', x: LAY.chart.x - 4, y: LAY.chart.y - 4, w: LAY.chart.w + 8, h: LAY.chart.h + 8 },
  { id: 'clock', label: 'Tide clock', shape: 'circle', x: LAY.clock.x, y: LAY.clock.y, r: LAY.clock.r + 10, glint: true },
  { id: 'key', label: 'Signal key', shape: 'rect', x: LAY.key.x, y: LAY.key.y, w: LAY.key.w, h: LAY.key.h, glint: true },
  { id: 'steps', label: 'Steps to the pier', shape: 'rect', x: LAY.steps.x, y: LAY.steps.y, w: LAY.steps.w, h: LAY.steps.h, glint: true },
  { id: 'note', label: 'Nix his card', shape: 'rect', x: LAY.note.x, y: LAY.note.y, w: LAY.note.w, h: LAY.note.h },
  { id: 'window', label: 'Window', shape: 'rect', x: LAY.window.x, y: LAY.window.y, w: LAY.window.w, h: LAY.window.h },
  { id: 'nix', label: 'Nix', shape: 'circle', x: LAY.nix.x, y: LAY.nix.y - 70, r: 62 },
];

export const PIER_HOTSPOTS = [
  { id: 'line', label: 'Mooring line', shape: 'circle', x: PIER.post1.x, y: PIER.post1.y - 96, r: 68, glint: true },
  { id: 'board', label: 'Relief board', shape: 'rect', x: PIER.board.x, y: PIER.board.y, w: PIER.board.w, h: PIER.board.h, glint: true },
  { id: 'tender', label: 'Relief tender', shape: 'rect', x: PIER.tender.x - 20, y: PIER.tender.y - 226, w: PIER.tender.w + 50, h: PIER.tender.h + 250 },
  { id: 'steps', label: 'Steps up to the room', shape: 'rect', x: 0, y: 0, w: 150, h: 210 },
];

/** Which hotspot is under the pointer, if any. */
export function hitTest(x, y, list = ROOM_HOTSPOTS) {
  for (const h of list) {
    if (h.shape === 'circle') {
      const dx = x - h.x;
      const dy = y - h.y;
      if (dx * dx + dy * dy <= h.r * h.r) return h;
    } else if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) {
      return h;
    }
  }
  return null;
}

/** A soft rim around the thing under the pointer, so the click target is obvious. */
export function drawHotspotHints(ctx, hover, t, list = ROOM_HOTSPOTS) {
  for (const h of list) {
    if (!h.glint) continue;
    const pulse = 0.35 + 0.25 * Math.sin(t * 1.8 + h.x * 0.01);
    ctx.save();
    ctx.strokeStyle = `rgba(246,214,150,${pulse * 0.9})`;
    ctx.lineWidth = 2.5;
    if (h.shape === 'circle') {
      ctx.beginPath();
      ctx.arc(h.x, h.y, h.r * 0.82, 0, Math.PI * 2);
      ctx.stroke();
    } else {
      ctx.strokeRect(h.x + 4, h.y + 4, h.w - 8, h.h - 8);
    }
    // A soft glint above the usable thing, so the eye finds it without a tutorial.
    const gx = h.shape === 'circle' ? h.x : h.x + h.w / 2;
    const gy = (h.shape === 'circle' ? h.y - h.r - 16 : h.y - 18) + Math.sin(t * 1.6 + h.x) * 3;
    const halo = ctx.createRadialGradient(gx, gy, 0, gx, gy, 19);
    halo.addColorStop(0, `rgba(255,238,190,${0.55 + pulse * 0.35})`);
    halo.addColorStop(1, 'rgba(255,238,190,0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(gx, gy, 19, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = `rgba(255,244,210,${0.7 + pulse * 0.3})`;
    ctx.beginPath();
    ctx.arc(gx, gy, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  if (hover) {
    ctx.save();
    ctx.strokeStyle = 'rgba(255,232,180,0.85)';
    ctx.lineWidth = 2.5;
    if (hover.shape === 'circle') {
      ctx.beginPath();
      ctx.arc(hover.x, hover.y, hover.r * 0.9, 0, Math.PI * 2);
      ctx.stroke();
    } else {
      ctx.strokeRect(hover.x + 2, hover.y + 2, hover.w - 4, hover.h - 4);
    }
    ctx.restore();
  }
}

/** The little label that follows the pointer and names the thing. */
export function drawHoverLabel(ctx, hover, mx, my) {
  if (!hover) return;
  ctx.save();
  ctx.font = 'italic 18px Georgia, serif';
  const w = ctx.measureText(hover.label).width + 26;
  // Below and to the right of the pointer, so it names the thing without hiding it.
  const x = Math.min(mx + 24, 1280 - w - 8);
  const y = Math.min(my + 20, 720 - 40);
  ctx.fillStyle = 'rgba(12,16,20,0.92)';
  ctx.fillRect(x, y, w, 32);
  ctx.strokeStyle = 'rgba(246,214,150,0.7)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(x + 0.75, y + 0.75, w - 1.5, 30.5);
  ctx.fillStyle = PAL.ink;
  ctx.fillText(hover.label, x + 13, y + 23);
  ctx.restore();
}

/** A drawn cursor: the screenshot has to show that the pointer knows what it is over. */
export function drawPointer(ctx, x, y) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = 'rgba(0,0,0,0.5)';
  ctx.beginPath();
  ctx.moveTo(2, 2);
  ctx.lineTo(2, 19);
  ctx.lineTo(6.5, 15);
  ctx.lineTo(9.5, 22);
  ctx.lineTo(12.5, 20.5);
  ctx.lineTo(9.5, 13.8);
  ctx.lineTo(14, 13);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f2e8d0';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, 17);
  ctx.lineTo(4.5, 13);
  ctx.lineTo(7.5, 20);
  ctx.lineTo(10.5, 18.5);
  ctx.lineTo(7.5, 11.8);
  ctx.lineTo(12, 11);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#0a0e12';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.restore();
}
