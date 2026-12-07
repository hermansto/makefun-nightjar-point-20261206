// The painted room: walls, floor, stove, desk, the signal lamp, the key panel, the window.
// Everything is drawn from shapes and gradients, so the game ships no image files.
import { W, H, PAL, LAY, POINT_NUMBER } from './config.js';
import { makeRng } from './random.js';

let grain = null;

/** Soft radial light pool, reused by the room's lamps. */
function glow(ctx, x, y, r, inner, outer) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, inner);
  g.addColorStop(1, outer);
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
}

function paintWalls(ctx, t) {
  const wall = ctx.createLinearGradient(0, 0, 0, LAY.floorLine);
  wall.addColorStop(0, PAL.wallTop);
  wall.addColorStop(1, PAL.wallLow);
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, W, LAY.floorLine);

  // Ambient wash: a little warm light from the lamp side, a little cold from the sea side,
  // so the room is dark but nothing in it is invisible.
  glow(ctx, 700, 300, 880, 'rgba(246,200,106,0.12)', 'rgba(246,200,106,0)');
  glow(ctx, 1110, 260, 720, 'rgba(120,170,210,0.09)', 'rgba(120,170,210,0)');
  glow(ctx, 150, 470, 420, 'rgba(224,120,40,0.10)', 'rgba(224,120,40,0)');

  // Vertical studs and one beam: the room is timber, not wallpaper.
  ctx.strokeStyle = 'rgba(0,0,0,0.28)';
  ctx.lineWidth = 3;
  for (let x = 60; x < W; x += 148) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x + 10, LAY.floorLine);
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(0,0,0,0.22)';
  ctx.fillRect(0, 296, W, 12);
  ctx.fillStyle = 'rgba(255,214,150,0.05)';
  ctx.fillRect(0, 292, W, 3);
}

function paintFloor(ctx) {
  const floor = ctx.createLinearGradient(0, LAY.floorLine, 0, H);
  floor.addColorStop(0, '#3d2f23');
  floor.addColorStop(0.45, '#2c2118');
  floor.addColorStop(1, '#160f0b');
  ctx.fillStyle = floor;
  ctx.fillRect(0, LAY.floorLine, W, H - LAY.floorLine);

  // Planks run away from the viewer.
  ctx.strokeStyle = 'rgba(0,0,0,0.30)';
  ctx.lineWidth = 2;
  for (let i = -6; i <= 14; i++) {
    const x = i * 96 + 40;
    ctx.beginPath();
    ctx.moveTo(x, LAY.floorLine);
    ctx.lineTo(x + (x - W / 2) * 0.55, H);
    ctx.stroke();
  }
  // Warm pool where the lamp stands.
  glow(ctx, 700, 560, 460, 'rgba(246,200,106,0.26)', 'rgba(246,200,106,0)');
  // Cold spill from the window.
  glow(ctx, 1110, 470, 320, 'rgba(110,160,200,0.13)', 'rgba(110,160,200,0)');
}

function paintWindow(ctx, story, t, rng) {
  const { x, y, w, h } = LAY.window;
  // Sea and sky.
  const sea = ctx.createLinearGradient(0, y, 0, y + h);
  sea.addColorStop(0, '#0b1a29');
  sea.addColorStop(0.62, PAL.sea);
  sea.addColorStop(1, PAL.seaLow);
  ctx.fillStyle = sea;
  ctx.fillRect(x, y, w, h);

  // Moon smeared by cloud.
  glow(ctx, x + w * 0.72, y + 74, 110, 'rgba(200,220,235,0.22)', 'rgba(200,220,235,0)');
  ctx.fillStyle = 'rgba(214,226,236,0.44)';
  ctx.beginPath();
  ctx.arc(x + w * 0.72, y + 74, 16, 0, Math.PI * 2);
  ctx.fill();

  // Horizon and its glint.
  const hy = y + h * 0.62;
  ctx.strokeStyle = 'rgba(140,180,205,0.35)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(x, hy);
  ctx.lineTo(x + w, hy);
  ctx.stroke();
  for (let i = 0; i < 14; i++) {
    const wx = x + rng() * w;
    const wy = hy + 6 + rng() * (h - (hy - y) - 12);
    const len = 6 + rng() * 22;
    ctx.strokeStyle = `rgba(150,190,210,${0.04 + rng() * 0.10})`;
    ctx.beginPath();
    ctx.moveTo(wx, wy);
    ctx.lineTo(wx + len, wy);
    ctx.stroke();
  }

  // Rain on the glass: same streaks every run, they only slide with time.
  for (let i = 0; i < 46; i++) {
    const rx = x + 6 + rng() * (w - 12);
    const base = y + 4 + rng() * (h - 20);
    const speed = 26 + rng() * 54;
    const ry = y + 4 + ((base - y + t * speed) % (h - 12));
    const len = 7 + rng() * 16;
    ctx.strokeStyle = `rgba(190,215,228,${0.10 + rng() * 0.14})`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(rx, ry);
    ctx.lineTo(rx - 1, ry + len);
    ctx.stroke();
  }

  // Iron frame.
  ctx.strokeStyle = '#0a0d11';
  ctx.lineWidth = 10;
  ctx.strokeRect(x, y, w, h);
  ctx.strokeStyle = 'rgba(150,150,140,0.16)';
  ctx.lineWidth = 2;
  ctx.strokeRect(x + 6, y + 6, w - 12, h - 12);
  ctx.fillStyle = '#0a0d11';
  ctx.fillRect(x + w / 2 - 5, y, 10, h);
  ctx.fillRect(x, y + h * 0.52 - 5, w, 10);

  // The ship's answering lamp.
  if (story.flags.shipAnswered) {
    const sx = x + w * 0.34;
    const sy = hy - 8;
    glow(ctx, sx, sy, 90, 'rgba(250,220,150,0.55)', 'rgba(250,220,150,0)');
    ctx.fillStyle = '#ffe6a8';
    ctx.beginPath();
    ctx.arc(sx, sy, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,230,168,0.85)';
    ctx.fillRect(sx - 16, sy - 4, 10, 8);
    ctx.fillStyle = '#0a1218';
    ctx.beginPath();
    ctx.moveTo(sx - 16, sy + 4);
    ctx.lineTo(sx + 4, sy + 4);
    ctx.lineTo(sx + 16, sy + 14);
    ctx.lineTo(sx - 24, sy + 14);
    ctx.closePath();
    ctx.fill();
  }
}

function paintStove(ctx, story, t) {
  const { x, y, w, h } = LAY.stove;
  // Flue.
  ctx.fillStyle = '#14181d';
  ctx.fillRect(x + w * 0.52, 60, 34, y - 60 + 10);
  ctx.fillStyle = 'rgba(255,255,255,0.04)';
  ctx.fillRect(x + w * 0.52 + 4, 60, 4, y - 60 + 6);

  // Body.
  const body = ctx.createLinearGradient(x, y, x + w, y + h);
  body.addColorStop(0, '#39424b');
  body.addColorStop(0.5, '#252c33');
  body.addColorStop(1, '#161b20');
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.moveTo(x + 10, y);
  ctx.lineTo(x + w - 10, y);
  ctx.lineTo(x + w, y + h);
  ctx.lineTo(x, y + h);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.07)';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Top plate and kettle.
  ctx.fillStyle = '#39424a';
  ctx.fillRect(x - 6, y - 14, w + 12, 16);
  ctx.fillStyle = 'rgba(255,235,200,0.22)';
  ctx.fillRect(x - 6, y - 14, w + 12, 3);
  ctx.fillStyle = '#1b2229';
  ctx.beginPath();
  ctx.ellipse(x + w * 0.36, y - 30, 30, 22, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,220,160,0.55)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(x + w * 0.36, y - 30, 30, 22, 0, Math.PI * 0.15, Math.PI * 1.15);
  ctx.stroke();
  ctx.fillStyle = '#141a20';
  ctx.fillRect(x + w * 0.36 + 26, y - 40, 22, 6);

  // Legs, so it stands like an iron stove instead of floating.
  ctx.fillStyle = '#12171b';
  ctx.fillRect(x + 16, y + h - 4, 14, 26);
  ctx.fillRect(x + w - 30, y + h - 4, 14, 26);
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.beginPath();
  ctx.ellipse(x + w / 2, y + h + 24, w * 0.52, 10, 0, 0, Math.PI * 2);
  ctx.fill();

  // Fire door.
  const dx = x + 30;
  const dy = y + 96;
  ctx.fillStyle = '#0a0c0f';
  ctx.fillRect(dx, dy, 112, 92);
  ctx.strokeStyle = 'rgba(200,150,80,0.30)';
  ctx.lineWidth = 2;
  ctx.strokeRect(dx + 4, dy + 4, 104, 84);

  // Embers breathe.
  const pulse = 0.72 + 0.14 * Math.sin(t * 1.7) + 0.06 * Math.sin(t * 5.1);
  glow(ctx, dx + 56, dy + 62, 86, `rgba(224,100,31,${0.42 * pulse})`, 'rgba(224,100,31,0)');
  ctx.fillStyle = `rgba(255,150,60,${0.55 * pulse})`;
  ctx.beginPath();
  ctx.ellipse(dx + 56, dy + 74, 38, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  for (let i = 0; i < 3; i++) {
    ctx.fillStyle = `rgba(255,196,110,${0.5 * pulse})`;
    ctx.beginPath();
    ctx.ellipse(dx + 26 + i * 30, dy + 88, 5, 14, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Grate bars across the fire door.
  ctx.strokeStyle = 'rgba(10,10,10,0.75)';
  ctx.lineWidth = 3;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo(dx + 12 + i * 26, dy + 20);
    ctx.lineTo(dx + 12 + i * 26, dy + 76);
    ctx.stroke();
  }

  // Handle.
  ctx.strokeStyle = '#6b7078';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(dx - 14, dy + 40);
  ctx.lineTo(dx - 26, dy + 52);
  ctx.stroke();
}

function paintDesk(ctx) {
  const { x, y, w, h } = LAY.desk;
  const wood = ctx.createLinearGradient(x, y, x, y + h);
  wood.addColorStop(0, '#6d4d2f');
  wood.addColorStop(0.16, '#573b25');
  wood.addColorStop(1, '#2f1f12');
  ctx.fillStyle = wood;
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = 'rgba(255,220,170,0.06)';
  ctx.fillRect(x, y, w, 5);
  ctx.strokeStyle = 'rgba(0,0,0,0.4)';
  ctx.lineWidth = 2;
  for (let i = 1; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo(x + 6, y + i * 26);
    ctx.lineTo(x + w - 6, y + i * 26);
    ctx.stroke();
  }

  // Open ledger: paper, rule lines, a scribble of handwriting.
  const L = LAY.ledger;
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.fillRect(L.x - 3, L.y + L.h - 4, L.w + 6, 8);
  ctx.fillStyle = PAL.paper;
  ctx.beginPath();
  ctx.moveTo(L.x, L.y + 4);
  ctx.quadraticCurveTo(L.x - 4, L.y + L.h / 2, L.x, L.y + L.h);
  ctx.lineTo(L.x + L.w / 2 - 2, L.y + L.h - 2);
  ctx.lineTo(L.x + L.w / 2, L.y + 2);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(L.x + L.w / 2 + 2, L.y + 2);
  ctx.lineTo(L.x + L.w, L.y + 4);
  ctx.quadraticCurveTo(L.x + L.w + 4, L.y + L.h / 2, L.x + L.w, L.y + L.h);
  ctx.lineTo(L.x + L.w / 2 + 2, L.y + L.h - 2);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(90,72,44,0.55)';
  ctx.lineWidth = 1;
  for (let i = 1; i < 5; i++) {
    const ly = L.y + 8 + i * 8;
    ctx.beginPath();
    ctx.moveTo(L.x + 8, ly);
    ctx.lineTo(L.x + L.w / 2 - 8, ly);
    ctx.moveTo(L.x + L.w / 2 + 8, ly);
    ctx.lineTo(L.x + L.w - 8, ly);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(70,55,35,0.8)';
  ctx.lineWidth = 1.4;
  for (let i = 0; i < 7; i++) {
    const sx = L.x + 10 + (i % 4) * 10;
    const sy = L.y + 10 + i * 5;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(sx + 8, sy + 2);
    ctx.stroke();
  }

  // Chart, rolled at one end.
  const C = LAY.chart;
  ctx.fillStyle = '#cfc3a0';
  ctx.fillRect(C.x, C.y, C.w, C.h);
  ctx.strokeStyle = 'rgba(90,72,44,0.5)';
  ctx.strokeRect(C.x + 0.5, C.y + 0.5, C.w - 1, C.h - 1);
  ctx.strokeStyle = 'rgba(150,60,50,0.85)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(C.x + 8, C.y + C.h - 8);
  ctx.lineTo(C.x + C.w - 10, C.y + 8);
  ctx.stroke();
  ctx.fillStyle = '#b8ac8c';
  ctx.beginPath();
  ctx.ellipse(C.x + C.w, C.y + C.h / 2, 5, C.h / 2, 0, 0, Math.PI * 2);
  ctx.fill();
}

function paintLamp(ctx, story, t) {
  const { x, y, r } = LAY.lamp;
  const P = LAY.pedestal;
  const lit = story.flags.lampLit;

  // Pedestal: brass collars top and bottom, a lit edge, and a shadow at its feet.
  const base = ctx.createLinearGradient(P.x, P.y, P.x + P.w, P.y);
  base.addColorStop(0, '#1d2227');
  base.addColorStop(0.35, '#3b4148');
  base.addColorStop(0.62, '#2a3036');
  base.addColorStop(1, '#141a1e');
  ctx.fillStyle = base;
  ctx.fillRect(P.x + 8, P.y, P.w - 16, P.h);
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.beginPath();
  ctx.ellipse(P.x + P.w / 2, P.y + P.h + 4, P.w * 0.62, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3c3428';
  ctx.fillRect(P.x - 6, P.y + P.h - 18, P.w + 12, 18);
  ctx.fillStyle = PAL.brassDark;
  ctx.fillRect(P.x + 4, P.y + 4, P.w - 8, 8);
  ctx.fillRect(P.x + 4, P.y + P.h - 30, P.w - 8, 8);
  ctx.fillStyle = 'rgba(199,154,78,0.45)';
  ctx.fillRect(P.x + 8, P.y + 12, 4, P.h - 46);
  ctx.fillStyle = 'rgba(255,226,170,0.14)';
  ctx.fillRect(P.x + 12, P.y + 12, 2, P.h - 46);

  // Cap and gallery.
  ctx.fillStyle = PAL.brassDark;
  ctx.beginPath();
  ctx.moveTo(x - 46, y - r - 6);
  ctx.lineTo(x + 46, y - r - 6);
  ctx.lineTo(x + 30, y - r + 16);
  ctx.lineTo(x - 30, y - r + 16);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PAL.brass;
  ctx.fillRect(x - 52, y + r - 22, 104, 14);

  // Glass: dull when cold, molten when lit.
  const glass = ctx.createRadialGradient(x - 18, y - 16, 6, x, y, r);
  if (lit) {
    glass.addColorStop(0, 'rgba(255,246,214,0.98)');
    glass.addColorStop(0.45, 'rgba(250,214,140,0.80)');
    glass.addColorStop(1, 'rgba(232,150,52,0.42)');
  } else {
    glass.addColorStop(0, 'rgba(120,138,148,0.30)');
    glass.addColorStop(1, 'rgba(46,58,66,0.20)');
  }
  ctx.fillStyle = glass;
  ctx.beginPath();
  ctx.ellipse(x, y, r * 0.72, r, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(210,220,225,0.22)';
  ctx.lineWidth = 2;
  ctx.stroke();

  if (lit) {
    // Mantle, halo, and the light it throws on the room.
    const flick = 0.9 + 0.06 * Math.sin(t * 7.3) + 0.04 * Math.sin(t * 13.1);
    glow(ctx, x, y, 300 * flick, `rgba(246,200,106,${0.34 * flick})`, 'rgba(246,200,106,0)');
    glow(ctx, x, y - 6, 96, 'rgba(255,252,232,0.95)', 'rgba(255,220,150,0)');
    ctx.fillStyle = 'rgba(255,250,228,0.95)';
    ctx.beginPath();
    ctx.moveTo(x - 10, y + 26);
    ctx.quadraticCurveTo(x - 22, y - 20, x, y - 44);
    ctx.quadraticCurveTo(x + 22, y - 16, x + 10, y + 26);
    ctx.closePath();
    ctx.fill();
    // Rays through the glass.
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + t * 0.1;
      ctx.strokeStyle = 'rgba(255,224,160,0.05)';
      ctx.lineWidth = 12;
      ctx.beginPath();
      ctx.moveTo(x + Math.cos(a) * 40, y + Math.sin(a) * 40);
      ctx.lineTo(x + Math.cos(a) * 190, y + Math.sin(a) * 190);
      ctx.stroke();
    }
    ctx.restore();
  } else {
    ctx.strokeStyle = 'rgba(190,205,215,0.12)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x - 34, y + 40);
    ctx.lineTo(x - 14, y - 52);
    ctx.stroke();
  }

  // Brass plate: Lamp No. 1.
  const B = LAY.plate;
  if (story.flags.hasSeenPlate) {
    ctx.fillStyle = '#8a6a2c';
    ctx.fillRect(B.x + 12, B.y + 18, B.w - 24, B.h - 26);
    ctx.strokeStyle = 'rgba(255,230,170,0.5)';
    ctx.lineWidth = 1;
    ctx.strokeRect(B.x + 14, B.y + 20, B.w - 28, B.h - 30);
    ctx.fillStyle = '#f4e6c2';
    ctx.font = '600 15px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('No. ' + POINT_NUMBER.lampNo, B.x + B.w / 2, B.y + 44);
    ctx.textAlign = 'left';
  }
}

function paintKeyPanel(ctx, story) {
  const { x, y, w, h } = LAY.key;
  // Brass box, screwed to the studs.
  const box = ctx.createLinearGradient(x, y, x + w, y + h);
  box.addColorStop(0, '#6f5526');
  box.addColorStop(0.4, '#96733a');
  box.addColorStop(1, '#48330f');
  ctx.fillStyle = box;
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = 'rgba(20,14,6,0.8)';
  ctx.lineWidth = 3;
  ctx.strokeRect(x + 1.5, y + 1.5, w - 3, h - 3);
  ctx.fillStyle = 'rgba(255,240,200,0.18)';
  ctx.fillRect(x + 6, y + 4, w - 12, 3);

  // Display slot: what has been keyed.
  ctx.fillStyle = '#0b0f12';
  ctx.fillRect(x + 14, y + 12, w - 28, 26);
  ctx.fillStyle = '#9fe0a0';
  ctx.font = '600 16px ui-monospace, monospace';
  ctx.textAlign = 'center';
  const shown = story.keyed.padEnd(3, '·').split('').join(' ');
  ctx.fillText(shown, x + w / 2, y + 31);
  ctx.textAlign = 'left';

  // Four round keys.
  for (let i = 0; i < 4; i++) {
    const cx = x + 30 + (i % 2) * 46;
    const cy = y + 66 + Math.floor(i / 2) * 40;
    const g = ctx.createRadialGradient(cx - 4, cy - 4, 2, cx, cy, 18);
    g.addColorStop(0, '#ffe6b0');
    g.addColorStop(1, '#6a4c1c');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(cx, cy, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(30,20,8,0.7)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#221704';
    ctx.font = '700 14px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(String(i + 1), cx, cy + 5);
    ctx.textAlign = 'left';
  }

  // Send lever.
  const lx = x + w - 30;
  const ly = y + 92;
  ctx.strokeStyle = '#2a2620';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(lx, ly + 18);
  ctx.lineTo(lx, ly - 8);
  ctx.stroke();
  ctx.fillStyle = '#d8b878';
  ctx.beginPath();
  ctx.arc(lx, ly - 12, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,235,190,0.65)';
  ctx.font = 'italic 11px Georgia, serif';
  ctx.fillText('send', lx - 16, y + h - 10);
}

function paintClock(ctx) {
  const { x, y, r } = LAY.clock;
  ctx.fillStyle = '#241d15';
  ctx.beginPath();
  ctx.arc(x, y, r + 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#cfc3a4';
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(20,16,10,0.35)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(x + 3, y + 3, r - 2, -0.4, Math.PI * 0.9);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(60,48,32,0.8)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(x + Math.cos(a) * (r - 10), y + Math.sin(a) * (r - 10));
    ctx.lineTo(x + Math.cos(a) * (r - 3), y + Math.sin(a) * (r - 3));
    ctx.stroke();
  }
  // 2 o'clock: the tide hour the game keeps repeating.
  ctx.strokeStyle = '#2a2118';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + Math.cos(Math.PI / 3) * (r * 0.52), y + Math.sin(Math.PI / 3) * (r * 0.52));
  ctx.stroke();
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x, y - r * 0.78);
  ctx.stroke();
  ctx.fillStyle = '#2a2118';
  ctx.beginPath();
  ctx.arc(x, y, 4, 0, Math.PI * 2);
  ctx.fill();
}

function paintGrain(ctx, seed) {
  if (!grain || grain.seed !== seed) {
    const c = document.createElement('canvas');
    c.width = W;
    c.height = H;
    const g = c.getContext('2d');
    const img = g.createImageData(W, H);
    const rng = makeRng(seed * 7919 + 13);
    for (let i = 0; i < img.data.length; i += 4) {
      const v = 128 + (rng() - 0.5) * 44;
      img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
      img.data[i + 3] = 22;
    }
    g.putImageData(img, 0, 0);
    grain = { canvas: c, seed };
  }
  ctx.save();
  ctx.globalCompositeOperation = 'overlay';
  ctx.globalAlpha = 0.5;
  ctx.drawImage(grain.canvas, 0, 0);
  ctx.restore();
}

function paintVignette(ctx) {
  const v = ctx.createRadialGradient(W / 2, H * 0.46, H * 0.32, W / 2, H * 0.5, H * 0.95);
  v.addColorStop(0, 'rgba(0,0,0,0)');
  v.addColorStop(1, 'rgba(0,0,0,0.52)');
  ctx.fillStyle = v;
  ctx.fillRect(0, 0, W, H);
}

/** A small warm lift, so the night room still reads at thumbnail size. */
function paintLift(ctx) {
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.fillStyle = 'rgba(26,22,16,0.16)';
  ctx.fillRect(0, 0, W, H);
  ctx.restore();
}

/** The stair hatch in the floor: black until the lamp is lit, then a warm rectangle of steps. */
function paintHatch(ctx, story, t) {
  const S = LAY.steps;
  // Recessed well, cut into the floorboards.
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(S.x + 14, S.y);
  ctx.lineTo(S.x + S.w - 14, S.y);
  ctx.lineTo(S.x + S.w, S.y + S.h);
  ctx.lineTo(S.x, S.y + S.h);
  ctx.closePath();
  ctx.fillStyle = '#0b0805';
  ctx.fill();

  if (story.flags.lampLit) {
    // Steps going down, lit from below: the only way onto the pier.
    const g = ctx.createLinearGradient(0, S.y, 0, S.y + S.h);
    g.addColorStop(0, 'rgba(246,200,106,0.45)');
    g.addColorStop(1, 'rgba(246,200,106,0.10)');
    ctx.fillStyle = g;
    ctx.fillRect(S.x + 12, S.y + 6, S.w - 24, S.h - 12);
    ctx.strokeStyle = 'rgba(20,14,8,0.7)';
    ctx.lineWidth = 3;
    for (let i = 0; i < 5; i++) {
      const y = S.y + 18 + i * 34;
      const inset = 12 + i * 6;
      ctx.beginPath();
      ctx.moveTo(S.x + inset, y);
      ctx.lineTo(S.x + S.w - inset, y);
      ctx.stroke();
    }
    glow(ctx, S.x + S.w * 0.5, S.y + S.h * 0.55, 240, 'rgba(246,200,106,0.20)', 'rgba(246,200,106,0)');
  } else {
    // A dead hatch with the grille still across it.
    ctx.strokeStyle = 'rgba(120,110,95,0.25)';
    ctx.lineWidth = 3;
    for (let i = 0; i < 5; i++) {
      const y = S.y + 20 + i * 34;
      ctx.beginPath();
      ctx.moveTo(S.x + 16, y);
      ctx.lineTo(S.x + S.w - 16, y);
      ctx.stroke();
    }
  }
  // Brass frame and lift ring.
  ctx.strokeStyle = 'rgba(160,120,60,0.55)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(S.x + 14, S.y);
  ctx.lineTo(S.x + S.w - 14, S.y);
  ctx.lineTo(S.x + S.w, S.y + S.h);
  ctx.lineTo(S.x, S.y + S.h);
  ctx.closePath();
  ctx.stroke();
  ctx.strokeStyle = 'rgba(199,154,78,0.8)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(S.x + S.w * 0.5, S.y + 14, 9, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
  void t;
}

/** Nix's pinned card: the order of the night, with one box he never filled in. */
function paintNote(ctx, story) {
  const N = LAY.note;
  ctx.save();
  // Shadow, card, and the pin.
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.fillRect(N.x + 4, N.y + 6, N.w, N.h);
  ctx.fillStyle = story.noteOpen ? '#e2d3ab' : '#cbbc95';
  ctx.fillRect(N.x, N.y, N.w, N.h);
  ctx.strokeStyle = 'rgba(70,52,30,0.75)';
  ctx.lineWidth = 2;
  ctx.strokeRect(N.x + 1, N.y + 1, N.w - 2, N.h - 2);
  ctx.fillStyle = '#8c6b2f';
  ctx.beginPath();
  ctx.arc(N.x + N.w / 2, N.y + 8, 5, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#2a2118';
  ctx.font = '700 13px Georgia, serif';
  ctx.fillText("NIX HIS CARD", N.x + 14, N.y + 26);
  ctx.strokeStyle = 'rgba(70,52,30,0.5)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(N.x + 14, N.y + 32);
  ctx.lineTo(N.x + N.w - 14, N.y + 32);
  ctx.stroke();

  // Four boxes: three drawn by Nix, one left empty on purpose.
  const labels = ['DRY', 'OIL', 'LIGHT', '?'];
  labels.forEach((label, i) => {
    const bx = N.x + 16 + (i % 2) * 80;
    const by = N.y + 44 + Math.floor(i / 2) * 44;
    const filled = i < 3;
    ctx.strokeStyle = filled ? 'rgba(70,52,30,0.8)' : 'rgba(120,40,30,0.85)';
    ctx.lineWidth = filled ? 1.5 : 2;
    ctx.strokeRect(bx, by, 62, 34);
    if (filled) {
      // A tick, in the keeper's hand.
      ctx.strokeStyle = 'rgba(60,90,50,0.9)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(bx + 8, by + 18);
      ctx.lineTo(bx + 15, by + 26);
      ctx.lineTo(bx + 30, by + 8);
      ctx.stroke();
    }
    ctx.fillStyle = filled ? '#3a2e1e' : '#8e2f22';
    ctx.font = '700 11px Georgia, serif';
    ctx.fillText(label, bx + 6, by + 13);
  });
  // The red note under the empty box.
  ctx.fillStyle = 'rgba(120,40,30,0.9)';
  ctx.font = 'italic 11px Georgia, serif';
  ctx.fillText('the relief fills it', N.x + 16, N.y + N.h - 8);
  ctx.restore();
}

/** Paint the room for this game state at time t (seconds). */
export function drawScene(ctx, story, t, seed) {
  const rng = makeRng(seed * 104729 + 7);
  paintWalls(ctx, t);
  paintFloor(ctx);
  paintHatch(ctx, story, t);
  paintWindow(ctx, story, t, rng);
  paintStove(ctx, story, t);
  paintDesk(ctx);
  paintNote(ctx, story);
  paintKeyPanel(ctx, story);
  paintClock(ctx);
  paintLamp(ctx, story, t);
  paintGrain(ctx, seed);
  paintLift(ctx);
  paintVignette(ctx);
}
