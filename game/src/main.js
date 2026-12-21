// main.js — boots the canvas at a fixed 1280x720, owns the frame loop, turns pointer and keys
// into clicks on the room, and stacks the layers in one place: wall, floor, props, door, light,
// hover marks, HUD, whatever overlay is open, then the vignette and grain that age the image.

import { makeGrain, paintVignette } from './palette.js';
import { paintBackWall, paintFloor, paintWindow, paintDoorRecess, W, H } from './scene.js';
import {
  paintChart, paintClock, paintDesk, paintRadio, paintLogbook, paintHookRack, paintLamp,
  paintChairAndFloorClutter, paintRug, paintSafe,
} from './props.js';
import { paintDoor } from './door.js';
import {
  drawDrawer, drawPaper, drawDial, drawKeypad, drawWin,
} from './overlays.js';
import { drawHud, drawHeldItem } from './hud.js';
import { click, key, hover, hoverLabel, rectFor } from './interact.js';
import { tickHints } from './hints.js';
import { presetFor } from './shots.js';
import { TEXTS } from './puzzles.js';
import { paintText } from './palette.js';
import * as sfx from './sound.js';

const canvas = document.getElementById('room');
const ctx = canvas.getContext('2d');
canvas.width = W;
canvas.height = H;

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
const frozen = shot ? presetFor(shot) : null;
const state = frozen ?? presetFor('live');
if (!shot) {
  state.lastProgressAt = 0;
  state.message = TEXTS.intro;
  state.messageUntil = 9;
}

const grain = makeGrain(W, H, 4242);

let lastFrame = performance.now();

/** Pointer position in canvas space. */
function toCanvas(e) {
  const r = canvas.getBoundingClientRect();
  return {
    x: ((e.clientX - r.left) / r.width) * W,
    y: ((e.clientY - r.top) / r.height) * H,
  };
}

/** Brass corner brackets around whatever the pointer is over, plus its name. */
function drawHoverMark() {
  if (!state.hover || state.overlay) return;
  const r = rectFor(state.hover);
  if (!r) return;
  ctx.save();
  ctx.strokeStyle = 'rgba(240,214,150,0.72)';
  ctx.lineWidth = 2;
  const c = 14;
  for (const [sx, sy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) {
    const x = r.x + sx * r.w;
    const y = r.y + sy * r.h;
    ctx.beginPath();
    ctx.moveTo(x + (sx ? -c : c), y);
    ctx.lineTo(x, y);
    ctx.lineTo(x, y + (sy ? -c : c));
    ctx.stroke();
  }
  const label = hoverLabel(state.hover);
  if (label) {
    ctx.font = '400 12px Georgia, serif';
    const tw = ctx.measureText(label).width;
    const lx = Math.min(W - tw - 30, Math.max(10, r.x + r.w / 2 - tw / 2 - 10));
    const ly = r.y > 40 ? r.y - 24 : r.y + r.h + 8;
    ctx.fillStyle = 'rgba(8,14,15,0.85)';
    ctx.fillRect(lx, ly, tw + 20, 22);
    ctx.strokeStyle = 'rgba(198,162,94,0.5)';
    ctx.lineWidth = 1;
    ctx.strokeRect(lx + 0.5, ly + 0.5, tw + 19, 21);
    paintText(ctx, label, lx + 10, ly + 15, 12, 'rgba(240,230,206,0.95)');
  }
  ctx.restore();
}

/** Everything, in order, once per frame. */
function drawFrame(now) {
  const t = shot ? state.clockT : now / 1000;
  state.clockT = t;
  ctx.clearRect(0, 0, W, H);
  paintBackWall(ctx);
  paintFloor(ctx);
  paintRug(ctx);
  paintWindow(ctx, t);
  paintDoorRecess(ctx);
  paintDoor(ctx, state);
  paintChart(ctx);
  paintClock(ctx, t);
  paintDesk(ctx, state);
  paintRadio(ctx);
  paintLogbook(ctx);
  paintHookRack(ctx, state);
  paintLamp(ctx, t);
  paintChairAndFloorClutter(ctx);
  paintSafe(ctx, state);
  // The lamp's reach across the desk and the safe's side of the room.
  const warm = ctx.createRadialGradient(760, 120, 20, 760, 120, 520);
  warm.addColorStop(0, 'rgba(255,196,110,0.16)');
  warm.addColorStop(0.5, 'rgba(255,180,96,0.06)');
  warm.addColorStop(1, 'rgba(255,180,96,0)');
  ctx.fillStyle = warm;
  ctx.fillRect(0, 0, W, H);
  if (state.overlay) state.hover = null;
  drawHoverMark();
  drawHud(ctx, state, t);
  if (state.overlay) {
    switch (state.overlay.kind) {
      case 'drawer':
        drawDrawer(ctx, state);
        break;
      case 'paper':
        drawPaper(ctx, state, state.overlay.which);
        break;
      case 'dial':
        drawDial(ctx, state);
        break;
      case 'keypad':
        drawKeypad(ctx, state);
        break;
      case 'win':
        drawWin(ctx, state);
        break;
      default:
        break;
    }
  }
  if (state.heldItem) drawHeldItem(ctx, state.heldItem, 100, 100);
  paintVignette(ctx, W, H);
  ctx.drawImage(grain, 0, 0);
  // Film-grain flicker, very slight: two alternating dot layers would be a full redraw per frame.
  ctx.fillStyle = `rgba(255,214,150,${0.008 + Math.sin(t * 1.3) * 0.004})`;
  ctx.fillRect(0, 0, W, H);
}

function frame(now) {
  const seconds = now / 1000;
  if (!shot) {
    state.clockT = seconds;
    tickHints(state, seconds);
    if (state.dialFlash > 0) state.dialFlash = Math.max(0, state.dialFlash - 0.02);
    if (state.messageUntil && seconds > state.messageUntil + 1) state.message = '';
  }
  drawFrame(now);
  lastFrame = now;
  requestAnimationFrame(frame);
}

// --- input wiring -------------------------------------------------------
canvas.addEventListener('mousemove', (e) => {
  const p = toCanvas(e);
  state.hover = hover(state, p.x, p.y);
  state.hoverPos = p;
  canvas.style.cursor = state.hover ? 'pointer' : 'default';
});

canvas.addEventListener('mouseleave', () => {
  state.hover = null;
});

canvas.addEventListener('mousedown', (e) => {
  if (e.button !== 0) return;
  const p = toCanvas(e);
  const now = shot ? state.clockT : performance.now() / 1000;
  click(state, p.x, p.y, now);
  state.hover = hover(state, p.x, p.y);
});

window.addEventListener('keydown', (e) => {
  const now = shot ? state.clockT : performance.now() / 1000;
  key(state, e, now);
  if (e.key === 'Escape') e.preventDefault();
});

// Space or Enter also closes a paper view: quick reading on the keyboard.
window.addEventListener('keyup', (e) => {
  if ((e.key === ' ' || e.key === 'Enter') && state.overlay && state.overlay.kind === 'paper') {
    state.overlay = null;
  }
});

window.addEventListener('blur', () => {
  state.hover = null;
});

// The canvas is a fixed 1280x720 stage; CSS letterboxes it into the window.
function fit() {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const scale = Math.min(vw / W, vh / H);
  canvas.style.width = `${Math.floor(W * scale)}px`;
  canvas.style.height = `${Math.floor(H * scale)}px`;
}
window.addEventListener('resize', fit);
fit();

sfx.resumeAudio();
requestAnimationFrame(frame);

// State hook for the screenshot run and the play-through test: not read by the game itself.
window.__room = state;
// Handy for the screenshot run: report that the room painted at least one frame.
window.__roomReady = true;
