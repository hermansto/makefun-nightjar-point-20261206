// Act two: the pier below the station. Painted from shapes only, like the room.
// The station's lamp (lit in act one) is the only light out here, so the beam that
// falls across the deck is the visible proof that act one happened.
import { W, H, PAL, PIER } from './config.js';
import { makeRng } from './random.js';

function glow(ctx, x, y, r, inner, outer) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, inner);
  g.addColorStop(1, outer);
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
}

function paintSky(ctx, rng) {
  const sky = ctx.createLinearGradient(0, 0, 0, PIER.horizon);
  sky.addColorStop(0, '#070f18');
  sky.addColorStop(0.55, '#122536');
  sky.addColorStop(1, '#27414f');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, PIER.horizon);

  // Cloud bank, fleeced, so the sky is not a flat gradient.
  for (let i = 0; i < 16; i++) {
    const cx = rng() * W;
    const cy = 30 + rng() * 190;
    const r = 40 + rng() * 120;
    const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
    g.addColorStop(0, `rgba(120,158,186,${0.05 + rng() * 0.07})`);
    g.addColorStop(1, 'rgba(120,158,186,0)');
    ctx.fillStyle = g;
    ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
  }

  // Moon, low and behind cloud.
  glow(ctx, 250, 96, 150, 'rgba(206,224,236,0.20)', 'rgba(206,224,236,0)');
  ctx.fillStyle = 'rgba(220,232,240,0.75)';
  ctx.beginPath();
  ctx.arc(250, 96, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(10,18,26,0.45)';
  ctx.beginPath();
  ctx.arc(266, 84, 30, 0, Math.PI * 2);
  ctx.fill();
}

function paintSea(ctx, t, rng) {
  const sea = ctx.createLinearGradient(0, PIER.horizon, 0, H);
  sea.addColorStop(0, '#152d3c');
  sea.addColorStop(0.5, '#0c1b26');
  sea.addColorStop(1, '#060e15');
  ctx.fillStyle = sea;
  ctx.fillRect(0, PIER.horizon, W, H - PIER.horizon);

  ctx.strokeStyle = 'rgba(150,190,210,0.20)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, PIER.horizon);
  ctx.lineTo(W, PIER.horizon);
  ctx.stroke();

  // Swell lines: long, thin, sliding sideways with the clock.
  for (let i = 0; i < 60; i++) {
    const wy = PIER.horizon + 8 + rng() * (H - PIER.horizon - 8);
    const scale = (wy - PIER.horizon) / (H - PIER.horizon);
    const len = 30 + rng() * 90 * scale;
    const wx = ((rng() * W + t * (8 + 22 * scale)) % (W + 200)) - 100;
    ctx.strokeStyle = `rgba(160,200,220,${0.05 + rng() * 0.10})`;
    ctx.lineWidth = 1 + scale * 1.6;
    ctx.beginPath();
    ctx.moveTo(wx, wy);
    ctx.lineTo(wx + len, wy);
    ctx.stroke();
  }

  // The station's beam, thrown from behind the viewer onto the water and the deck.
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const beam = ctx.createLinearGradient(0, H, 620, 300);
  beam.addColorStop(0, 'rgba(246,200,106,0.20)');
  beam.addColorStop(1, 'rgba(246,200,106,0)');
  ctx.fillStyle = beam;
  ctx.beginPath();
  ctx.moveTo(240, H);
  ctx.lineTo(700, 220);
  ctx.lineTo(1010, 300);
  ctx.lineTo(620, H);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function paintDeck(ctx) {
  const d = PIER.deck;
  // Deck planks, running out to the tender.
  ctx.fillStyle = '#2a2118';
  ctx.beginPath();
  ctx.moveTo(0, d + 40);
  ctx.lineTo(W, d - 30);
  ctx.lineTo(W, H);
  ctx.lineTo(0, H);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 7; i++) {
    ctx.beginPath();
    ctx.moveTo(0, d + 52 + i * 36);
    ctx.lineTo(W, d - 18 + i * 36);
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(255,226,170,0.10)';
  ctx.beginPath();
  ctx.moveTo(0, d + 40);
  ctx.lineTo(W, d - 30);
  ctx.lineTo(W, d - 22);
  ctx.lineTo(0, d + 48);
  ctx.closePath();
  ctx.fill();

  // Wet sheen from the beam.
  glow(ctx, 470, 640, 420, 'rgba(246,200,106,0.16)', 'rgba(246,200,106,0)');
}

function paintPosts(ctx, story) {
  // Two mooring posts: the near one carries the line the tender swings from.
  for (const [i, p] of [PIER.post1, PIER.post2].entries()) {
    ctx.fillStyle = '#1a1510';
    ctx.fillRect(p.x - 13, p.y - 118, 26, 128);
    ctx.fillStyle = 'rgba(255,226,170,0.16)';
    ctx.fillRect(p.x - 13, p.y - 118, 5, 128);
    ctx.fillStyle = '#0e0b08';
    ctx.beginPath();
    ctx.ellipse(p.x, p.y + 10, 30, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    if (i === 0) {
      // The loose line: draped in the water until it is tied.
      ctx.strokeStyle = story.flags.tiedLine ? 'rgba(220,200,160,0.85)' : 'rgba(200,182,146,0.7)';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(p.x, p.y - 100);
      if (story.flags.tiedLine) {
        ctx.quadraticCurveTo(p.x + 90, p.y - 60, PIER.tender.x + 10, PIER.deck - 26);
      } else {
        ctx.quadraticCurveTo(p.x + 30, p.y + 20, p.x + 74, H - 10);
      }
      ctx.stroke();
      if (story.flags.tiedLine) {
        // Two turns around the post, so "tied" is a shape and not a word.
        ctx.lineWidth = 4;
        for (let k = 0; k < 2; k++) {
          ctx.beginPath();
          ctx.ellipse(p.x, p.y - 92 + k * 14, 20, 8, 0, 0, Math.PI * 2);
          ctx.stroke();
        }
      }
    }
  }
}

/** The relief tender: hull, cabin, mast lamp, and the signal board above the cabin. */
function paintTender(ctx, story, t) {
  const { x, y, w, h } = PIER.tender;
  const swing = story.flags.tiedLine ? 0 : Math.sin(t * 0.8) * 4;

  ctx.save();
  ctx.translate(0, swing);

  // Reflection under the hull.
  glow(ctx, x + w * 0.5, y + h + 40, 240, 'rgba(246,200,106,0.10)', 'rgba(246,200,106,0)');

  // Hull: a heavy fishing boat turned broadside.
  ctx.fillStyle = '#101a22';
  ctx.beginPath();
  ctx.moveTo(x - 10, y + 10);
  ctx.lineTo(x + w + 20, y + 6);
  ctx.lineTo(x + w - 6, y + h);
  ctx.quadraticCurveTo(x + w * 0.5, y + h + 22, x + 26, y + h - 4);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(255,226,170,0.10)';
  ctx.beginPath();
  ctx.moveTo(x - 10, y + 10);
  ctx.lineTo(x + w + 20, y + 6);
  ctx.lineTo(x + w + 18, y + 20);
  ctx.lineTo(x - 8, y + 24);
  ctx.closePath();
  ctx.fill();

  // Cabin with a lit window.
  ctx.fillStyle = '#16222b';
  ctx.fillRect(x + 92, y - 66, 120, 78);
  ctx.fillStyle = '#2a3a45';
  ctx.fillRect(x + 92, y - 66, 120, 8);
  ctx.fillStyle = story.flags.lampFlashing ? 'rgba(255,236,178,0.95)' : 'rgba(120,140,150,0.35)';
  ctx.fillRect(x + 112, y - 48, 34, 26);
  ctx.fillRect(x + 156, y - 48, 34, 26);

  // Mast and the lantern on top of it.
  ctx.strokeStyle = '#0d1419';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(x + 152, y - 66);
  ctx.lineTo(x + 152, y - 212);
  ctx.stroke();
  ctx.strokeStyle = '#0d1419';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x + 132, y - 190);
  ctx.lineTo(x + 176, y - 190);
  ctx.stroke();

  const lampY = y - 196;
  if (story.flags.shipAnswered) {
    // Answered: her lantern comes down the mast, and the board holds the number steady.
    const drop = 54;
    glow(ctx, x + 152, lampY + drop, 90, 'rgba(255,226,168,0.42)', 'rgba(255,226,168,0)');
    ctx.fillStyle = '#f0c080';
  } else if (story.flags.lampFlashing) {
    glow(ctx, x + 152, lampY, 120, 'rgba(255,238,190,0.75)', 'rgba(255,238,190,0)');
    ctx.fillStyle = '#fff4d2';
  } else {
    glow(ctx, x + 152, lampY, 40, 'rgba(246,200,106,0.20)', 'rgba(246,200,106,0)');
    ctx.fillStyle = '#4a4436';
  }
  const lampDrawY = lampY + (story.flags.shipAnswered ? 54 : 0);
  ctx.beginPath();
  ctx.arc(x + 152, lampDrawY, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(20,16,10,0.8)';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Yardarm board: three big digits, lit only once the tender has been called.
  const B = PIER.board;
  ctx.fillStyle = '#0b0f12';
  ctx.fillRect(B.x, B.y, B.w, B.h);
  ctx.strokeStyle = 'rgba(199,154,78,0.85)';
  ctx.lineWidth = 3;
  ctx.strokeRect(B.x + 1.5, B.y + 1.5, B.w - 3, B.h - 3);
  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = 'rgba(199,154,78,0.55)';
    ctx.beginPath();
    ctx.arc(B.x + 12 + i * (B.w - 24) / 3, B.y + 10, 3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.textAlign = 'center';
  ctx.font = '700 46px ui-monospace, monospace';
  // Once the watch is relieved her board is dismissed: the digits go warm and dim.
  const answered = story.flags.shipAnswered;
  const lit = answered || story.flags.lampFlashing;
  const shown = lit ? story.reliefCode : '···';
  ctx.fillStyle = answered ? 'rgba(214,150,86,0.55)' : lit ? '#a8f0ac' : 'rgba(120,140,120,0.45)';
  ctx.fillText(shown.split('').join(' '), B.x + B.w / 2, B.y + B.h - 26);
  ctx.font = 'italic 13px Georgia, serif';
  ctx.fillStyle = answered ? 'rgba(232,221,200,0.4)' : 'rgba(232,221,200,0.55)';
  ctx.fillText(answered ? 'watch taken' : 'relief watch', B.x + B.w / 2, B.y + B.h - 8);
  ctx.textAlign = 'left';

  ctx.restore();
}

function paintGrain(ctx, seed) {
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const g = c.getContext('2d');
  const img = g.createImageData(W, H);
  const rng = makeRng(seed * 7717 + 3);
  for (let i = 0; i < img.data.length; i += 4) {
    const v = 128 + (rng() - 0.5) * 44;
    img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
    img.data[i + 3] = 22;
  }
  g.putImageData(img, 0, 0);
  ctx.save();
  ctx.globalCompositeOperation = 'overlay';
  ctx.globalAlpha = 0.5;
  ctx.drawImage(c, 0, 0);
  ctx.restore();
}

function paintVignette(ctx) {
  const v = ctx.createRadialGradient(W / 2, H * 0.5, H * 0.34, W / 2, H * 0.52, H * 0.98);
  v.addColorStop(0, 'rgba(0,0,0,0)');
  v.addColorStop(1, 'rgba(0,0,0,0.55)');
  ctx.fillStyle = v;
  ctx.fillRect(0, 0, W, H);
}

/** Wren on the deck, lantern in hand — the same silhouette as in the room. */
export function drawWrenOnPier(ctx, t, x, y) {
  const breath = Math.sin(t * 1.2) * 2;
  ctx.save();
  ctx.translate(x, y + breath);
  ctx.fillStyle = 'rgba(0,0,0,0.5)';
  ctx.beginPath();
  ctx.ellipse(0, 6, 44, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  const lg = ctx.createRadialGradient(-30, -100, 2, -30, -100, 96);
  lg.addColorStop(0, 'rgba(246,200,106,0.42)');
  lg.addColorStop(1, 'rgba(246,200,106,0)');
  ctx.fillStyle = lg;
  ctx.fillRect(-130, -200, 200, 200);

  ctx.fillStyle = PAL.coat;
  ctx.beginPath();
  ctx.moveTo(-16, -212);
  ctx.lineTo(14, -210);
  ctx.quadraticCurveTo(28, -150, 24, -96);
  ctx.lineTo(34, 0);
  ctx.lineTo(8, 0);
  ctx.lineTo(4, -70);
  ctx.lineTo(-4, -70);
  ctx.lineTo(-10, 0);
  ctx.lineTo(-36, 0);
  ctx.quadraticCurveTo(-30, -120, -22, -170);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-24, -192);
  ctx.quadraticCurveTo(0, -228, 22, -194);
  ctx.quadraticCurveTo(6, -180, -24, -192);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.arc(1, -200, 15, 0, Math.PI * 2);
  ctx.fill();

  // Arm out, lantern hanging: the light on the deck comes from her hand.
  ctx.strokeStyle = PAL.coat;
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(-18, -160);
  ctx.lineTo(-34, -118);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,238,190,0.9)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-34, -116);
  ctx.lineTo(-34, -104);
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,244,210,0.95)';
  ctx.fillRect(-44, -104, 20, 26);
  ctx.strokeStyle = 'rgba(40,30,16,0.9)';
  ctx.lineWidth = 2;
  ctx.strokeRect(-44, -104, 20, 26);
  glow(ctx, -34, -91, 60, 'rgba(255,238,190,0.5)', 'rgba(255,238,190,0)');

  ctx.strokeStyle = 'rgba(246,212,152,0.9)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(14, -206);
  ctx.quadraticCurveTo(30, -150, 26, -96);
  ctx.stroke();
  ctx.restore();
}

/** Paint the pier for this game state at time t (seconds). */
export function drawPier(ctx, story, t, seed) {
  const rng = makeRng(seed * 91193 + 11);
  paintSky(ctx, rng);
  paintSea(ctx, t, rng);
  paintTender(ctx, story, t);
  paintDeck(ctx);
  paintPosts(ctx, story);
  paintGrain(ctx, seed);
  paintVignette(ctx);
}
