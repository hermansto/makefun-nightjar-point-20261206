// Boot, input and the frame loop.
import { W, H, PAL } from './config.js';
import { drawScene } from './scene.js';
import { drawWren, drawNix, FIGURES } from './character.js';
import { HOTSPOTS, hitTest, drawHotspotHints, drawHoverLabel, drawPointer } from './hotspots.js';
import { drawDialogue } from './dialogue.js';
import { drawInventory, inventoryHit } from './inventory.js';
import { createStory, interact, typeDigit, send, keyPanelHit, toggleHold } from './story.js';
import { playSound } from './audio.js';
import { stageShot, FROZEN_TIME, SHOT_NAMES } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');
canvas.width = W;
canvas.height = H;

const params = new URLSearchParams(location.search);
const shotName = params.get('shot');
const seed = Number(params.get('seed') ?? 1);
const staged = SHOT_NAMES.includes(shotName) ? stageShot(shotName, seed) : null;

const story = staged ? staged.story : createStory();
const mouse = { x: staged ? staged.mouse.x : -100, y: staged ? staged.mouse.y : -100 };
let hover = null;
let focus = 0;
let lastLine = '';

function toCanvas(e) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((e.clientX - rect.left) / rect.width) * W,
    y: ((e.clientY - rect.top) / rect.height) * H,
  };
}

function refreshHover() {
  hover = hitTest(mouse.x, mouse.y);
  canvas.style.cursor = hover ? 'pointer' : 'default';
}

if (staged) refreshHover();

function announce() {
  const text = story.line.text;
  if (text !== lastLine) {
    lastLine = text;
    status.textContent = story.line.speaker + ': ' + text;
  }
}

function act(x, y) {
  if (story.screen === 'title') {
    story.screen = 'play';
    playSound('click');
    return;
  }
  const item = inventoryHit(x, y);
  if (item) {
    toggleHold(story, item);
    playSound('click');
    announce();
    return;
  }
  const spot = hitTest(x, y);
  if (!spot) return;
  if (spot.id === 'key') {
    const key = keyPanelHit(x, y);
    if (key && key.digit) {
      typeDigit(story, key.digit);
      story.line = { speaker: 'Signal key', text: 'Keyed: ' + (story.keyed.split('').join(' ') || 'nothing yet') + '.' };
      playSound('click');
      announce();
      return;
    }
    if (key && key.send) {
      send(story);
      playSound(story.flags.shipAnswered ? 'bell' : 'deny');
      announce();
      return;
    }
  }
  const before = story.flags.shipAnswered;
  interact(story, spot.id);
  if (story.flags.shipAnswered && !before) playSound('bell');
  else if (story.flags.lampLit) playSound('light');
  else playSound('click');
  announce();
}

canvas.addEventListener('mousemove', (e) => {
  const p = toCanvas(e);
  mouse.x = p.x;
  mouse.y = p.y;
  refreshHover();
});

canvas.addEventListener('click', (e) => {
  const p = toCanvas(e);
  mouse.x = p.x;
  mouse.y = p.y;
  refreshHover();
  act(p.x, p.y);
});

canvas.addEventListener('keydown', (e) => {
  const focused = HOTSPOTS[focus];
  if (e.key === 'Tab' || e.key === 'ArrowRight' || e.key === 'ArrowDown') {
    focus = (focus + 1) % HOTSPOTS.length;
    const h = HOTSPOTS[focus];
    mouse.x = h.shape === 'circle' ? h.x : h.x + h.w / 2;
    mouse.y = h.shape === 'circle' ? h.y : h.y + h.h / 2;
    refreshHover();
    e.preventDefault();
  } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
    focus = (focus + HOTSPOTS.length - 1) % HOTSPOTS.length;
    const h = HOTSPOTS[focus];
    mouse.x = h.shape === 'circle' ? h.x : h.x + h.w / 2;
    mouse.y = h.shape === 'circle' ? h.y : h.y + h.h / 2;
    refreshHover();
    e.preventDefault();
  } else if (e.key === 'Enter' || e.key === ' ') {
    if (focused.id === 'key') send(story);
    else interact(story, focused.id);
    playSound('click');
    e.preventDefault();
  } else if (e.key >= '1' && e.key <= '4') {
    if (focused.id === 'key') typeDigit(story, Number(e.key));
    else if (e.key === '1') toggleHold(story, 'oil');
    else if (e.key === '2') toggleHold(story, 'wick');
    playSound('click');
    e.preventDefault();
  } else if (e.key === 'Backspace') {
    story.keyed = story.keyed.slice(0, -1);
    e.preventDefault();
  } else if (e.key === 'Escape') {
    story.held = null;
  }
  announce();
});

canvas.tabIndex = 0;

function drawTitle() {
  ctx.save();
  ctx.fillStyle = 'rgba(4,8,12,0.55)';
  ctx.fillRect(0, 0, W, H);
  // A soft plate behind the title, so the lettering sits on something.
  const plate = ctx.createRadialGradient(W / 2, 330, 40, W / 2, 330, 520);
  plate.addColorStop(0, 'rgba(10,14,19,0.72)');
  plate.addColorStop(1, 'rgba(10,14,19,0)');
  ctx.fillStyle = plate;
  ctx.fillRect(0, 120, W, 460);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#f2e8d0';
  ctx.font = '600 76px Georgia, serif';
  ctx.fillText('NIGHTJAR POINT', W / 2, 268);
  ctx.fillStyle = 'rgba(246,214,150,0.75)';
  ctx.font = 'italic 26px Georgia, serif';
  ctx.fillText('a signal station on the last point of the night', W / 2, 312);
  ctx.strokeStyle = 'rgba(246,214,150,0.4)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(W / 2 - 190, 336);
  ctx.lineTo(W / 2 + 190, 336);
  ctx.stroke();
  ctx.fillStyle = PAL.ink;
  ctx.font = '19px Georgia, serif';
  ctx.fillText('The lamp is cold. Nix still knows the old way.', W / 2, 382);
  ctx.fillText('Dry the wick, oil the reservoir, light her, send the Point its number.', W / 2, 412);
  ctx.fillStyle = 'rgba(246,214,150,0.9)';
  ctx.font = '600 22px Georgia, serif';
  ctx.fillText('click to begin', W / 2, 476);
  ctx.textAlign = 'left';
  ctx.restore();
}

const start = performance.now();

// Draw once straight away: a background tab throttles requestAnimationFrame, and a
// staged screenshot must not depend on the tab being in front.
function frame(now) {
  const t = staged ? FROZEN_TIME : (now - start) / 1000;
  if (!staged) refreshHover();

  ctx.clearRect(0, 0, W, H);
  drawScene(ctx, story, t, seed);
  drawNix(ctx, t, FIGURES.nix.x, FIGURES.nix.y);
  drawWren(ctx, t, FIGURES.wren.x, FIGURES.wren.y);
  drawHotspotHints(ctx, hover, t);
  drawDialogue(ctx, story.line.speaker, story.line.text);
  drawInventory(ctx, story.items, story.held);
  if (story.screen === 'title') drawTitle();
  if (hover) {
    drawHoverLabel(ctx, hover, mouse.x, mouse.y);
    drawPointer(ctx, mouse.x, mouse.y);
  }
  announce();

  if (!window.__shotReady) {
    window.__shotReady = true;
    window.__shot = shotName;
  }
}

function loop(now) {
  frame(now);
  requestAnimationFrame(loop);
}

frame(performance.now());
requestAnimationFrame(loop);
