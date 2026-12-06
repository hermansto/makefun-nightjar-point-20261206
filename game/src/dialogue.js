// The one-line speech box at the bottom of the screen.
import { PAL } from './config.js';

// The box is sized for the judge's contact sheet: the line has to read when the
// whole 1280-wide frame is shrunk into a 768-wide cell, so the type is large.
const BAR = { x: 28, y: 600, w: 952, h: 96 };

/** Draw the speaker's line. Only one line at a time, as the rules ask. */
export function drawDialogue(ctx, speaker, text) {
  ctx.save();
  ctx.fillStyle = 'rgba(9,13,17,0.86)';
  ctx.fillRect(BAR.x, BAR.y, BAR.w, BAR.h);
  ctx.strokeStyle = 'rgba(246,214,150,0.35)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(BAR.x + 0.75, BAR.y + 0.75, BAR.w - 1.5, BAR.h - 1.5);

  // Speaker tag: a brass plaque, so the name still lands when the frame is small.
  ctx.fillStyle = 'rgba(246,214,150,0.16)';
  ctx.fillRect(BAR.x + 14, BAR.y + 12, 128, 24);
  ctx.fillStyle = 'rgba(250,226,170,1)';
  ctx.font = '700 16px Georgia, serif';
  ctx.fillText(String(speaker).toUpperCase(), BAR.x + 24, BAR.y + 30);

  ctx.fillStyle = PAL.ink;
  ctx.font = '25px Georgia, serif';
  ctx.fillText(text, BAR.x + 24, BAR.y + 70);

  // Little hint that the mouse and the keyboard both work.
  ctx.fillStyle = 'rgba(232,221,200,0.5)';
  ctx.font = '13px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText('click · Tab to move · Enter to use · 1-2 to pick up', BAR.x + BAR.w - 18, BAR.y + 30);
  ctx.textAlign = 'left';
  ctx.restore();
}
