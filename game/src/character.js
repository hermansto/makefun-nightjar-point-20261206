// The two figures: Wren (the keeper you play) and Nix (the keeper who remembers).
// Both are drawn as dark silhouettes with one warm rim, so they read by shape alone.
import { PAL, LAY } from './config.js';

/** Wren, standing, oilskin coat, a hand lantern at her side. */
export function drawWren(ctx, t, x, y) {
  const breath = Math.sin(t * 1.3) * 2;
  ctx.save();
  ctx.translate(x, y + breath);

  // Contact shadow: a dark pool at the feet separates her from the floorboards.
  ctx.fillStyle = 'rgba(0,0,0,0.5)';
  ctx.beginPath();
  ctx.ellipse(-4, 6, 46, 11, 0, 0, Math.PI * 2);
  ctx.fill();

  // Lantern glow first, so the coat is lit from its own hand.
  const lg = ctx.createRadialGradient(-26, -96, 2, -26, -96, 74);
  lg.addColorStop(0, 'rgba(246,200,106,0.35)');
  lg.addColorStop(1, 'rgba(246,200,106,0)');
  ctx.fillStyle = lg;
  ctx.fillRect(-110, -180, 170, 170);

  // Coat: a long narrow wedge with a flared hem.
  ctx.fillStyle = PAL.coat;
  ctx.beginPath();
  ctx.moveTo(-16, -216);
  ctx.lineTo(14, -214);
  ctx.quadraticCurveTo(30, -150, 26, -96);
  ctx.lineTo(36, 0);
  ctx.lineTo(8, 0);
  ctx.lineTo(4, -70);
  ctx.lineTo(-4, -70);
  ctx.lineTo(-10, 0);
  ctx.lineTo(-38, 0);
  ctx.quadraticCurveTo(-30, -120, -22, -170);
  ctx.closePath();
  ctx.fill();

  // Hood and shoulders.
  ctx.beginPath();
  ctx.moveTo(-24, -196);
  ctx.quadraticCurveTo(0, -232, 22, -198);
  ctx.quadraticCurveTo(6, -184, -24, -196);
  ctx.closePath();
  ctx.fill();

  // Head inside the hood.
  ctx.beginPath();
  ctx.arc(1, -204, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1a2229';
  ctx.beginPath();
  ctx.arc(4, -206, 11, 0, Math.PI * 2);
  ctx.fill();

  // The rim light: a single bright edge where the lamp reaches her.
  ctx.strokeStyle = 'rgba(246,212,152,0.95)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(14, -214);
  ctx.quadraticCurveTo(30, -150, 26, -96);
  ctx.lineTo(36, -4);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(0, -220);
  ctx.quadraticCurveTo(18, -216, 22, -198);
  ctx.stroke();

  // A cooler edge on the shadow side, so the silhouette is not a flat cut-out.
  ctx.strokeStyle = 'rgba(120,160,190,0.35)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-22, -170);
  ctx.quadraticCurveTo(-30, -120, -38, -2);
  ctx.stroke();

  // Hand lantern: brass hoop and a small flame.
  ctx.strokeStyle = '#8a6a30';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(-26, -96, 11, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#2a2118';
  ctx.fillRect(-34, -104, 16, 16);
  ctx.fillStyle = 'rgba(255,228,168,0.9)';
  ctx.beginPath();
  ctx.ellipse(-26, -96, 4, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  // Boots.
  ctx.fillStyle = '#070b0e';
  ctx.fillRect(-34, 0, 24, 9);
  ctx.fillRect(8, 0, 24, 9);
  ctx.restore();
}

/** Nix, seated on a stool by the stove, hat and pipe, breathing slower than you. */
export function drawNix(ctx, t, x, y) {
  const breath = Math.sin(t * 0.9 + 1.2) * 1.6;
  ctx.save();
  ctx.translate(x, y + breath);

  // Contact shadow under the stool.
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.beginPath();
  ctx.ellipse(0, 58, 56, 12, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#1c252f';

  // Stool.
  ctx.fillRect(-30, 14, 60, 7);
  ctx.fillRect(-26, 21, 6, 34);
  ctx.fillRect(20, 21, 6, 34);

  // Hunched body, broad at the shoulders, knees forward.
  ctx.beginPath();
  ctx.moveTo(-34, -66);
  ctx.quadraticCurveTo(-44, -20, -30, 14);
  ctx.lineTo(30, 14);
  ctx.quadraticCurveTo(40, -30, 26, -66);
  ctx.quadraticCurveTo(0, -84, -34, -66);
  ctx.closePath();
  ctx.fill();

  // Knees.
  ctx.beginPath();
  ctx.ellipse(-30, 14, 22, 12, -0.2, 0, Math.PI * 2);
  ctx.ellipse(30, 14, 22, 12, 0.2, 0, Math.PI * 2);
  ctx.fill();

  // Head and the round hat brim that makes him Nix at a glance.
  ctx.beginPath();
  ctx.arc(2, -92, 18, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(2, -104, 34, 8, -0.06, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-18, -104);
  ctx.quadraticCurveTo(2, -132, 24, -106);
  ctx.closePath();
  ctx.fill();

  // Pipe, and a thread of smoke.
  ctx.strokeStyle = '#0e1319';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(14, -88);
  ctx.lineTo(40, -80);
  ctx.stroke();
  ctx.fillStyle = '#1c252f';
  ctx.beginPath();
  ctx.arc(42, -79, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(210,210,200,0.10)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(44, -84);
  ctx.quadraticCurveTo(52 + Math.sin(t) * 6, -112, 44 + Math.sin(t * 0.7) * 10, -140);
  ctx.stroke();

  // Ember rim on the stove side.
  ctx.strokeStyle = 'rgba(224,120,40,0.55)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-34, -64);
  ctx.quadraticCurveTo(-44, -20, -30, 12);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-14, -104);
  ctx.quadraticCurveTo(-2, -112, 2, -110);
  ctx.stroke();

  ctx.restore();
}

/** Where the figures stand, so the rest of the code agrees with the painting. */
export const FIGURES = {
  wren: { x: LAY.wren.x, y: LAY.wren.y },
  nix: { x: LAY.nix.x, y: LAY.nix.y },
};
