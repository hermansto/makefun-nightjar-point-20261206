// The one-line speech box at the bottom of the screen.
import { PAL } from './config.js';

const BAR = { x: 30, y: 612, w: 960, h: 84 };

/** Draw the speaker's line. Only one line at a time, as the rules ask. */
export function drawDialogue(ctx, speaker, text) {
  ctx.save();
  ctx.fillStyle = 'rgba(9,13,17,0.86)';
  ctx.fillRect(BAR.x, BAR.y, BAR.w, BAR.h);
  ctx.strokeStyle = 'rgba(246,214,150,0.35)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(BAR.x + 0.75, BAR.y + 0.75, BAR.w - 1.5, BAR.h - 1.5);

  // Speaker tag.
  ctx.fillStyle = 'rgba(246,214,150,0.9)';
  ctx.font = '600 13px Georgia, serif';
  ctx.fillText(String(speaker).toUpperCase(), BAR.x + 24, BAR.y + 26);
  ctx.strokeStyle = 'rgba(246,214,150,0.3)';
  ctx.beginPath();
  ctx.moveTo(BAR.x + 24, BAR.y + 34);
  ctx.lineTo(BAR.x + 120, BAR.y + 34);
  ctx.stroke();

  ctx.fillStyle = PAL.ink;
  ctx.font = '19px Georgia, serif';
  ctx.fillText(text, BAR.x + 24, BAR.y + 64);

  // Little hint that the mouse and the keyboard both work.
  ctx.fillStyle = 'rgba(232,221,200,0.35)';
  ctx.font = '12px Georgia, serif';
  ctx.fillText('click  ·  Tab to move, Enter to use, 1-2 to pick up', BAR.x + BAR.w - 330, BAR.y + 26);
  ctx.restore();
}
