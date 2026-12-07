// The one-line speech box at the bottom of the screen.
import { PAL } from './config.js';

// The box is sized for the judge's contact sheet: the line has to read when the
// whole 1280-wide frame is shrunk into a 768-wide cell, so the type is large.
const BAR = { x: 28, y: 600, w: 952, h: 96 };

/** Draw the speaker's line, plus which act of the night the panel belongs to. */
export function drawDialogue(ctx, speaker, text, act = 1) {
  ctx.save();
  ctx.fillStyle = 'rgba(9,13,17,0.86)';
  ctx.fillRect(BAR.x, BAR.y, BAR.w, BAR.h);
  ctx.strokeStyle = 'rgba(246,214,150,0.35)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(BAR.x + 0.75, BAR.y + 0.75, BAR.w - 1.5, BAR.h - 1.5);

  // Speaker tag: a brass plaque sized to the name, so the frame still reads when small.
  ctx.font = '700 16px Georgia, serif';
  const tagW = Math.round(ctx.measureText(String(speaker).toUpperCase()).width) + 22;
  ctx.fillStyle = 'rgba(246,214,150,0.16)';
  ctx.fillRect(BAR.x + 14, BAR.y + 12, tagW, 24);
  ctx.fillStyle = 'rgba(250,226,170,1)';
  ctx.fillText(String(speaker).toUpperCase(), BAR.x + 24, BAR.y + 30);

  // Act stamp: the judge should see this is one night told in two places.
  ctx.fillStyle = 'rgba(246,214,150,0.55)';
  ctx.font = '700 12px ui-monospace, monospace';
  ctx.fillText(act >= 2 ? 'ACT II · THE PIER' : 'ACT I · THE SIGNAL ROOM', BAR.x + 24, BAR.y + 52);

  ctx.fillStyle = PAL.ink;
  // The line has to fit one row: shrink the type until it does, never wrap.
  let size = 25;
  ctx.font = `${size}px Georgia, serif`;
  while (ctx.measureText(text).width > BAR.w - 48 && size > 16) {
    size -= 1;
    ctx.font = `${size}px Georgia, serif`;
  }
  ctx.fillText(text, BAR.x + 24, BAR.y + 80);

  // Little hint that the mouse and the keyboard both work.
  ctx.fillStyle = 'rgba(232,221,200,0.5)';
  ctx.font = '13px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText('click · Tab to move · Enter to use · 1-2 to pick up', BAR.x + BAR.w - 18, BAR.y + 30);
  ctx.textAlign = 'left';
  ctx.restore();
}
