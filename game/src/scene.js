// scene.js — the room itself: the damp back wall, the board floor, the night window with its
// lighthouse beam, and the doorway recess the steel door hangs in. Nothing interactive here.

import { INK, makeRng, vgrad, lightPool, softShadow } from './palette.js';

export const W = 1280;
export const H = 720;
export const WALL_FLOOR_Y = 540;

/** The one place the room's clickable parts live; interact.js hit-tests against this. */
export const LAYOUT = {
  window: { x: 44, y: 62, w: 232, h: 312 },
  chart: { x: 300, y: 74, w: 256, h: 194 },
  clock: { cx: 640, cy: 130, r: 50 },
  lamp: { cx: 760, shadeY: 60, plateX: 716, plateY: 168 },
  hooks: { x: 962, y: 248, w: 84, h: 88 },
  key: { x: 988, y: 276, w: 34, h: 46 },
  desk: { x: 296, y: 392, w: 324, h: 148 },
  radio: { x: 306, y: 314, w: 92, h: 78 },
  logbook: { x: 470, y: 362, w: 96, h: 30 },
  padlock: { x: 448, y: 430, w: 48, h: 46 },
  safe: { x: 800, y: 296, w: 152, h: 168 },
  door: { x: 1058, y: 56, w: 204, h: 556 },
  keypad: { x: 1086, y: 330, w: 64, h: 96 },
};

const rng = makeRng(1907);

/** Back wall: teal plaster gone damp near the floor, with a faint rising tide line. */
export function paintBackWall(ctx) {
  vgrad(ctx, 0, 0, W, WALL_FLOOR_Y, INK.wallTop, INK.wallLow);
  const r = makeRng(4411);
  ctx.save();
  // Plaster blotches.
  for (let i = 0; i < 90; i++) {
    const x = r() * W;
    const y = r() * WALL_FLOOR_Y;
    const rad = 14 + r() * 70;
    ctx.fillStyle = `rgba(${8 + Math.floor(r() * 24)},${28 + Math.floor(r() * 26)},${30 + Math.floor(r() * 22)},${0.05 + r() * 0.08})`;
    ctx.beginPath();
    ctx.ellipse(x, y, rad, rad * (0.4 + r() * 0.8), r() * 3, 0, Math.PI * 2);
    ctx.fill();
  }
  // Damp tide mark crawling up from the skirting.
  for (let x = 0; x < W; x += 12) {
    const h = 46 + Math.sin(x * 0.021) * 14 + Math.sin(x * 0.077) * 9 + r() * 10;
    ctx.fillStyle = 'rgba(6,16,16,0.32)';
    ctx.fillRect(x, WALL_FLOOR_Y - h, 12, h);
  }
  // Two hairline cracks.
  ctx.strokeStyle = 'rgba(5,10,10,0.42)';
  ctx.lineWidth = 1.4;
  for (const [sx, sy, len] of [[596, 44, 250], [930, 96, 340]]) {
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    let px = sx;
    let py = sy;
    for (let i = 0; i < 12; i++) {
      px += (r() - 0.5) * 26;
      py += len / 12;
      ctx.lineTo(px, py);
    }
    ctx.stroke();
  }
  // Skirting board.
  ctx.fillStyle = '#1a2422';
  ctx.fillRect(0, WALL_FLOOR_Y - 22, W, 22);
  ctx.fillStyle = 'rgba(0,0,0,0.5)';
  ctx.fillRect(0, WALL_FLOOR_Y - 3, W, 3);
  ctx.fillStyle = 'rgba(120,150,140,0.10)';
  ctx.fillRect(0, WALL_FLOOR_Y - 22, W, 2);
  ctx.restore();
}

/** Board floor in one-point perspective, wet near the window, warm near the desk. */
export function paintFloor(ctx) {
  vgrad(ctx, 0, WALL_FLOOR_Y, W, H - WALL_FLOOR_Y, INK.floorMid, INK.floorDark);
  const vpx = 640;
  const vpy = 330;
  ctx.save();
  // Board seams fanning out from the vanishing point.
  for (let i = -14; i <= 14; i++) {
    const xTop = vpx + i * 120;
    const xBot = vpx + i * 236;
    ctx.strokeStyle = 'rgba(6,3,2,0.55)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(xTop + (xTop - vpx) * 0.35, WALL_FLOOR_Y);
    ctx.lineTo(xBot + (xBot - vpx) * 0.55, H);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(180,120,70,0.06)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(xTop + 3 + (xTop - vpx) * 0.35, WALL_FLOOR_Y);
    ctx.lineTo(xBot + 4 + (xBot - vpx) * 0.55, H);
    ctx.stroke();
  }
  // Short cross joints.
  const r = makeRng(88);
  for (let d = 0; d < 5; d++) {
    const y = WALL_FLOOR_Y + 18 + d * 38;
    const step = 90 + d * 34;
    for (let x = -60 + r() * step; x < W; x += step) {
      ctx.strokeStyle = 'rgba(5,3,2,0.4)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + 42 + r() * 26, y);
      ctx.stroke();
    }
  }
  // Sheen of wet boards under the window.
  const g = ctx.createLinearGradient(0, WALL_FLOOR_Y, 0, H);
  g.addColorStop(0, 'rgba(20,52,60,0.30)');
  g.addColorStop(0.5, 'rgba(14,38,46,0.12)');
  g.addColorStop(1, 'rgba(6,18,24,0.0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, WALL_FLOOR_Y, 470, H - WALL_FLOOR_Y);
  ctx.restore();
  softShadow(ctx, 470, 548, 200, 26, 0.9);
}

/** The night outside: moon, sea, the lighthouse and its sweeping beam. t drives the sweep. */
export function paintWindow(ctx, t) {
  const { x, y, w, h } = LAYOUT.window;
  ctx.save();
  // Wooden reveal and frame.
  ctx.fillStyle = '#0c1517';
  ctx.fillRect(x - 12, y - 12, w + 24, h + 24);
  ctx.fillStyle = '#2a1f17';
  ctx.fillRect(x - 8, y - 8, w + 16, h + 16);
  ctx.fillStyle = '#0d1c22';
  ctx.fillRect(x, y, w, h);
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  // Sky.
  vgrad(ctx, x, y, w, h * 0.62, '#07131b', '#16333c');
  const moonX = x + w * 0.7;
  const moonY = y + h * 0.19;
  const halo = ctx.createRadialGradient(moonX, moonY, 2, moonX, moonY, 74);
  halo.addColorStop(0, 'rgba(226,240,236,0.75)');
  halo.addColorStop(0.25, 'rgba(180,214,214,0.28)');
  halo.addColorStop(1, 'rgba(120,170,180,0)');
  ctx.fillStyle = halo;
  ctx.fillRect(x, y, w, h * 0.6);
  ctx.fillStyle = INK.moon;
  ctx.beginPath();
  ctx.arc(moonX, moonY, 17, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(160,180,180,0.35)';
  ctx.beginPath();
  ctx.arc(moonX - 5, moonY - 4, 4, 0, Math.PI * 2);
  ctx.arc(moonX + 6, moonY + 3, 3, 0, Math.PI * 2);
  ctx.fill();
  // Slow cloud band.
  const r = makeRng(712);
  for (let i = 0; i < 9; i++) {
    const cx = x + ((r() * w + t * 4) % (w + 80)) - 40;
    const cy = y + 20 + r() * h * 0.36;
    ctx.fillStyle = `rgba(40,64,72,${0.18 + r() * 0.16})`;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 40 + r() * 46, 8 + r() * 8, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Sea.
  const horizon = y + h * 0.58;
  vgrad(ctx, x, horizon, w, y + h - horizon, '#14343c', '#08161c');
  ctx.fillStyle = 'rgba(220,238,232,0.16)';
  for (let i = 0; i < 26; i++) {
    const wy = horizon + 4 + i * ((y + h - horizon) / 27);
    const ww = 10 + ((i * 37) % 50);
    ctx.fillRect(moonX - ww / 2 + Math.sin(i * 1.7 + t * 0.8) * 6, wy, ww, 1.4);
  }
  // Headland and lighthouse on the left.
  ctx.fillStyle = '#0a1518';
  ctx.beginPath();
  ctx.moveTo(x - 4, horizon + 8);
  ctx.lineTo(x + 20, horizon - 4);
  ctx.lineTo(x + 66, horizon + 2);
  ctx.lineTo(x + 92, horizon + 14);
  ctx.lineTo(x + 84, horizon + 20);
  ctx.lineTo(x - 4, horizon + 22);
  ctx.closePath();
  ctx.fill();
  const lx = x + 52;
  const ltop = horizon - 46;
  ctx.fillStyle = '#c8d6cf';
  ctx.beginPath();
  ctx.moveTo(lx - 6, horizon + 2);
  ctx.lineTo(lx - 3.5, ltop + 10);
  ctx.lineTo(lx + 3.5, ltop + 10);
  ctx.lineTo(lx + 6, horizon + 2);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#8f3b2c';
  ctx.fillRect(lx - 5.2, ltop + 22, 10.4, 7);
  ctx.fillStyle = '#1d2a2b';
  ctx.fillRect(lx - 4.6, ltop, 9.2, 10);
  const lampY = ltop + 5;
  ctx.fillStyle = INK.lampCore;
  ctx.beginPath();
  ctx.arc(lx, lampY, 3.4, 0, Math.PI * 2);
  ctx.fill();
  // The beam sweeping across the window, two wedges, fading with distance.
  const angle = Math.sin(t * 0.55) * 0.62;
  for (const dir of [1, -1]) {
    const a = angle * dir + (dir === 1 ? 0 : Math.PI);
    const len = 190;
    const spread = 0.10;
    const grad = ctx.createLinearGradient(lx, lampY, lx + Math.cos(a) * len, lampY + Math.sin(a) * len);
    grad.addColorStop(0, 'rgba(255,236,178,0.36)');
    grad.addColorStop(1, 'rgba(255,236,178,0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(lx, lampY);
    ctx.lineTo(lx + Math.cos(a - spread) * len, lampY + Math.sin(a - spread) * len);
    ctx.lineTo(lx + Math.cos(a + spread) * len, lampY + Math.sin(a + spread) * len);
    ctx.closePath();
    ctx.fill();
  }
  // Rain streaks on the glass.
  const rr = makeRng(2024);
  ctx.strokeStyle = 'rgba(170,205,210,0.20)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 46; i++) {
    const rx = x + rr() * w;
    const ry = y + ((rr() * h + t * 310) % h);
    ctx.beginPath();
    ctx.moveTo(rx, ry);
    ctx.lineTo(rx - 2, ry + 12 + rr() * 10);
    ctx.stroke();
  }
  // Glass fog in the lower corners.
  const fog = ctx.createLinearGradient(0, y + h - 90, 0, y + h);
  fog.addColorStop(0, 'rgba(150,180,180,0)');
  fog.addColorStop(1, 'rgba(150,180,180,0.20)');
  ctx.fillStyle = fog;
  ctx.fillRect(x, y + h - 90, w, 90);
  ctx.restore();
  // Mullions and sill.
  ctx.strokeStyle = '#2b2118';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(x + w / 2, y);
  ctx.lineTo(x + w / 2, y + h);
  ctx.moveTo(x, y + h * 0.5);
  ctx.lineTo(x + w, y + h * 0.5);
  ctx.stroke();
  ctx.strokeStyle = '#3a2c1f';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x + w / 2 - 2, y);
  ctx.lineTo(x + w / 2 - 2, y + h);
  ctx.stroke();
  // Sill board.
  ctx.fillStyle = '#332419';
  ctx.fillRect(x - 20, y + h + 6, w + 40, 14);
  ctx.fillStyle = 'rgba(0,0,0,0.5)';
  ctx.fillRect(x - 20, y + h + 19, w + 40, 3);
  ctx.fillStyle = 'rgba(190,150,100,0.18)';
  ctx.fillRect(x - 20, y + h + 6, w + 40, 2);
  // Cold spill onto the wall around the frame.
  lightPool(ctx, x + w * 0.5, y + h * 0.55, 210, 'rgba(90,140,150,0.10)', 'rgba(90,140,150,0)');
  ctx.restore();
}

/** The recess in the wall the steel door sits in. */
export function paintDoorRecess(ctx) {
  const { x, y, w, h } = LAYOUT.door;
  ctx.save();
  ctx.fillStyle = '#0b1315';
  ctx.fillRect(x - 14, y - 14, w + 28, h + 22);
  ctx.strokeStyle = '#27353a';
  ctx.lineWidth = 3;
  ctx.strokeRect(x - 10, y - 10, w + 20, h + 14);
  // A sliver of cold light under the door.
  const g = ctx.createLinearGradient(0, y + h, 0, y + h + 26);
  g.addColorStop(0, 'rgba(150,205,215,0.20)');
  g.addColorStop(1, 'rgba(150,205,215,0)');
  ctx.fillStyle = g;
  ctx.fillRect(x - 4, y + h, w + 8, 26);
  ctx.restore();
}
