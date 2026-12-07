// The watch log, opened from the desk. One sheet of paper that shows the whole puzzle:
// the order of the night, our own number, and the empty box that only the relief can fill.
import { W, H, PAL } from './config.js';

export const LOG = {
  page: { x: 56, y: 26, w: 1168, h: 560 },
  chain: { x: 96, y: 190, w: 470, h: 62 },
  ours: { x: 640, y: 196 },
  hers: { x: 640, y: 372 },
};

function ink(ctx, size, style = '') {
  ctx.font = `700 ${size}px Georgia, serif`;
  ctx.fillStyle = style || '#2a2118';
}

/** Draw the log sheet: paper, ink, the order of the night, and two numbers. */
export function drawLogPage(ctx, story, t, seed) {
  void seed;
  const P = LOG.page;

  // Desk under the sheet.
  ctx.fillStyle = '#241d16';
  ctx.fillRect(0, 0, W, H);

  // The sheet itself, with a soft curl shadow at the right.
  ctx.fillStyle = 'rgba(0,0,0,0.5)';
  ctx.fillRect(P.x + 10, P.y + 12, P.w, P.h);
  const paper = ctx.createLinearGradient(P.x, P.y, P.x + P.w, P.y + P.h);
  paper.addColorStop(0, '#efe2c0');
  paper.addColorStop(0.5, '#e6d7b2');
  paper.addColorStop(1, '#d8c79f');
  ctx.fillStyle = paper;
  ctx.fillRect(P.x, P.y, P.w, P.h);
  ctx.strokeStyle = 'rgba(90,70,40,0.55)';
  ctx.lineWidth = 2;
  ctx.strokeRect(P.x + 1, P.y + 1, P.w - 2, P.h - 2);

  // Ruled lines, the way a log page is actually ruled.
  ctx.strokeStyle = 'rgba(110,90,60,0.16)';
  ctx.lineWidth = 1;
  for (let y = P.y + 100; y < P.y + P.h - 20; y += 38) {
    ctx.beginPath();
    ctx.moveTo(P.x + 24, y);
    ctx.lineTo(P.x + P.w - 24, y);
    ctx.stroke();
  }

  // Header.
  ink(ctx, 40);
  ctx.fillText('NIGHTJAR POINT · LOG OF THE WATCH', P.x + 40, P.y + 68);
  ctx.font = 'italic 22px Georgia, serif';
  ctx.fillStyle = '#5a4a30';
  ctx.fillText('the seventh night · the Point was dark since the bar went under', P.x + 40, P.y + 100);
  ctx.strokeStyle = 'rgba(60,45,25,0.7)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(P.x + 40, P.y + 118);
  ctx.lineTo(P.x + P.w - 40, P.y + 118);
  ctx.stroke();

  // Left column: the order of the night, drawn as a chain of boxes.
  ink(ctx, 26, '#3a2e1e');
  ctx.fillText('THE ORDER OF THE NIGHT', LOG.chain.x, LOG.chain.y - 18);

  const steps = [
    { label: 'DRY THE WICK', done: true },
    { label: 'OIL THE RESERVOIR', done: true },
    { label: 'LIGHT THE POINT', done: true },
    { label: 'THE RELIEF ANSWERS', done: false },
  ];
  steps.forEach((s, i) => {
    const y = LOG.chain.y + i * (LOG.chain.h + 14);
    ctx.strokeStyle = s.done ? 'rgba(60,45,25,0.85)' : 'rgba(140,45,35,0.9)';
    ctx.lineWidth = s.done ? 2 : 2.5;
    ctx.strokeRect(LOG.chain.x, y, LOG.chain.w, LOG.chain.h);
    if (s.done) {
      // A tick, in the keeper's hand.
      ctx.strokeStyle = 'rgba(50,85,45,0.95)';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(LOG.chain.x + 22, y + 40);
      ctx.lineTo(LOG.chain.x + 36, y + 56);
      ctx.lineTo(LOG.chain.x + 64, y + 18);
      ctx.stroke();
    } else {
      ink(ctx, 40, '#8e2f22');
      ctx.fillText('?', LOG.chain.x + 22, y + 52);
    }
    ink(ctx, 28, s.done ? '#3a2e1e' : '#8e2f22');
    ctx.fillText(s.label, LOG.chain.x + 86, y + 46);
    // The arrow that ties one box to the next.
    if (i < steps.length - 1) {
      ctx.strokeStyle = 'rgba(60,45,25,0.55)';
      ctx.lineWidth = 2;
      const ax = LOG.chain.x + LOG.chain.w / 2;
      ctx.beginPath();
      ctx.moveTo(ax, y + LOG.chain.h);
      ctx.lineTo(ax, y + LOG.chain.h + 14);
      ctx.stroke();
    }
  });

  // Right column: our number, and the box the relief fills.
  ink(ctx, 26, '#3a2e1e');
  ctx.fillText('OUR NUMBER', LOG.ours.x, LOG.ours.y);
  ctx.font = 'italic 19px Georgia, serif';
  ctx.fillStyle = '#6a583a';
  ctx.fillText('read from the room, three places', LOG.ours.x + 250, LOG.ours.y);

  const readings = [
    ['tide hour', 'two', 'the tide clock'],
    ['sounding', 'three', 'the chart'],
    ['lamp No.', 'one', 'the brass plate'],
  ];
  readings.forEach((r, i) => {
    const y = LOG.ours.y + 38 + i * 46;
    ctx.font = '23px Georgia, serif';
    ctx.fillStyle = '#3a2e1e';
    ctx.fillText(r[0], LOG.ours.x, y);
    ctx.font = '700 30px Georgia, serif';
    ctx.fillStyle = '#241a10';
    ctx.fillText(r[1], LOG.ours.x + 190, y + 6);
    ctx.font = 'italic 18px Georgia, serif';
    ctx.fillStyle = '#7a6a4a';
    ctx.textAlign = 'right';
    ctx.fillText(r[2], P.x + P.w - 40, y + 2);
    ctx.textAlign = 'left';
  });

  ctx.strokeStyle = 'rgba(140,45,35,0.55)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(LOG.ours.x, LOG.hers.y - 34);
  ctx.lineTo(P.x + P.w - 40, LOG.hers.y - 34);
  ctx.stroke();

  ink(ctx, 26, '#8e2f22');
  ctx.fillText('HER NUMBER', LOG.hers.x, LOG.hers.y);
  ctx.font = 'italic 19px Georgia, serif';
  ctx.fillStyle = '#8e2f22';
  ctx.fillText('written nowhere in this room', LOG.hers.x + 250, LOG.hers.y);

  // Three empty boxes: the relief flashes them from her board on the pier.
  for (let i = 0; i < 3; i++) {
    const bx = LOG.hers.x + i * 96;
    const by = LOG.hers.y + 26;
    ctx.strokeStyle = 'rgba(140,45,35,0.9)';
    ctx.lineWidth = 2.5;
    ctx.setLineDash([9, 7]);
    ctx.strokeRect(bx, by, 76, 84);
    ctx.setLineDash([]);
    ink(ctx, 34, 'rgba(140,45,35,0.75)');
    ctx.textAlign = 'center';
    ctx.fillText('—', bx + 38, by + 56);
    ctx.textAlign = 'left';
  }
  ctx.font = 'italic 20px Georgia, serif';
  ctx.fillStyle = '#8e2f22';
  ctx.fillText('read them off her board, on the pier, once the Point is lit', LOG.hers.x, LOG.hers.y + 140);

  // Footer, and the pen that wrote it.
  ctx.font = 'italic 21px Georgia, serif';
  ctx.fillStyle = '#5a4a30';
  ctx.fillText('a watch is only a watch if somebody answers it', P.x + 40, P.y + P.h - 34);
  ctx.save();
  ctx.translate(P.x + P.w - 120, P.y + P.h - 60);
  ctx.rotate(-0.5);
  ctx.fillStyle = '#3a2e1e';
  ctx.fillRect(-4, -54, 8, 62);
  ctx.fillStyle = '#8e2f22';
  ctx.beginPath();
  ctx.moveTo(-5, 8);
  ctx.lineTo(5, 8);
  ctx.lineTo(0, 26);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Faint lamplight from the room, so the sheet is not a flat scan.
  const g = ctx.createRadialGradient(P.x + 180, P.y + 120, 40, P.x + 180, P.y + 120, 620);
  g.addColorStop(0, 'rgba(246,200,106,0.16)');
  g.addColorStop(1, 'rgba(246,200,106,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  void t;
  void PAL;
}
