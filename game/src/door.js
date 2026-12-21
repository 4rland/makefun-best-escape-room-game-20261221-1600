// door.js — the steel door at the right of the frame: its stencilled station sign, hinges,
// handle, keypad panel with its little LCD, and the dawn the door shows once it is unlocked.

import { INK, makeRng, lightPool, roundRect, paintText, softShadow } from './palette.js';
import { LAYOUT } from './scene.js';

/** The closed door with its sign, wired-glass porthole, keypad and notice plate. */
export function paintDoor(ctx, state) {
  const { x, y, w, h } = LAYOUT.door;
  ctx.save();
  if (state.doorOpen) {
    paintOpenDoorway(ctx, x, y, w, h);
    ctx.restore();
    return;
  }
  const steel = ctx.createLinearGradient(x, y, x + w, y + h);
  steel.addColorStop(0, '#4c5d5c');
  steel.addColorStop(0.35, '#35464a');
  steel.addColorStop(0.7, '#2a383c');
  steel.addColorStop(1, '#1f2b2e');
  ctx.fillStyle = steel;
  ctx.fillRect(x, y, w, h);
  const r = makeRng(606);
  for (let i = 0; i < 70; i++) {
    ctx.strokeStyle = `rgba(210,230,230,${0.02 + r() * 0.04})`;
    ctx.lineWidth = 0.7 + r();
    const sx = x + r() * w;
    ctx.beginPath();
    ctx.moveTo(sx, y + 2);
    ctx.lineTo(sx + (r() - 0.5) * 10, y + h - 2);
    ctx.stroke();
  }
  // Rust running from the hinges.
  for (const hy of [y + 90, y + 330, y + 440]) {
    const rust = ctx.createLinearGradient(x, hy, x + 80, hy + 60);
    rust.addColorStop(0, 'rgba(140,74,40,0.35)');
    rust.addColorStop(1, 'rgba(140,74,40,0)');
    ctx.fillStyle = rust;
    ctx.fillRect(x, hy - 8, 90, 80);
  }
  // Panel seams.
  ctx.strokeStyle = 'rgba(8,14,16,0.65)';
  ctx.lineWidth = 2.4;
  ctx.strokeRect(x + 14, y + 14, w - 28, h - 28);
  ctx.strokeStyle = 'rgba(200,225,225,0.07)';
  ctx.lineWidth = 1;
  ctx.strokeRect(x + 16, y + 16, w - 32, h - 32);
  // Rivet rows down both edges.
  for (let i = 0; i < 10; i++) {
    for (const rx of [x + 24, x + w - 24]) {
      const ry = y + 40 + i * 52;
      ctx.fillStyle = '#59696a';
      ctx.beginPath();
      ctx.arc(rx, ry, 4.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(0,0,0,0.45)';
      ctx.beginPath();
      ctx.arc(rx + 1.2, ry + 1.4, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // Hinges on the left edge.
  for (const hy of [y + 60, y + 300, y + 480]) {
    ctx.fillStyle = '#1a2325';
    roundRect(ctx, x - 6, hy, 18, 46, 3);
    ctx.fill();
    ctx.fillStyle = 'rgba(160,190,190,0.18)';
    ctx.fillRect(x - 4, hy + 4, 3, 38);
  }
  // Station sign, stencilled across the top.
  ctx.fillStyle = 'rgba(14,22,24,0.55)';
  roundRect(ctx, x + 30, y + 40, w - 60, 52, 4);
  ctx.fill();
  ctx.strokeStyle = 'rgba(200,180,130,0.30)';
  ctx.lineWidth = 1.4;
  ctx.stroke();
  paintText(ctx, 'SIGNAL', x + w / 2, y + 63, 19, 'rgba(226,208,158,0.88)', {
    align: 'center',
    family: 'Georgia, serif',
    weight: 700,
    tracking: 3,
  });
  paintText(ctx, 'STATION 7', x + w / 2 + 1.5, y + 83, 19, 'rgba(226,208,158,0.88)', {
    align: 'center',
    family: 'Georgia, serif',
    weight: 700,
    tracking: 3,
  });
  // Wired-glass porthole.
  const px = x + w / 2 + 10;
  const py = y + 168;
  const pr = 42;
  ctx.fillStyle = '#0c1618';
  ctx.beginPath();
  ctx.arc(px, py, pr + 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#6a7a78';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(px, py, pr + 5, 0, Math.PI * 2);
  ctx.stroke();
  const glass = ctx.createRadialGradient(px - 12, py - 12, 2, px, py, pr);
  glass.addColorStop(0, '#3d6b74');
  glass.addColorStop(0.55, '#1d3b46');
  glass.addColorStop(1, '#0e2029');
  ctx.fillStyle = glass;
  ctx.beginPath();
  ctx.arc(px, py, pr, 0, Math.PI * 2);
  ctx.fill();
  // The night's only colour: the lamp beam passing the porthole glass.
  ctx.strokeStyle = 'rgba(255,220,150,0.22)';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(px - 30, py - 10);
  ctx.lineTo(px + 26, py - 22);
  ctx.stroke();
  // Wired glass mesh.
  ctx.strokeStyle = 'rgba(190,220,220,0.14)';
  ctx.lineWidth = 1;
  for (let i = -4; i <= 4; i++) {
    ctx.beginPath();
    ctx.moveTo(px + i * 10 - 30, py - pr);
    ctx.lineTo(px + i * 10 + 30, py + pr);
    ctx.moveTo(px + i * 10 + 30, py - pr);
    ctx.lineTo(px + i * 10 - 30, py + pr);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(0,0,0,0.45)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(px, py, pr, 0, Math.PI * 2);
  ctx.stroke();
  // Handle and latch plate.
  ctx.fillStyle = '#1b2426';
  roundRect(ctx, x + w - 44, y + 300, 26, 96, 6);
  ctx.fill();
  ctx.strokeStyle = 'rgba(190,210,210,0.2)';
  ctx.lineWidth = 1.2;
  ctx.stroke();
  ctx.fillStyle = '#93a29b';
  roundRect(ctx, x + w - 42, y + 336, 22, 12, 4);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,235,190,0.35)';
  roundRect(ctx, x + w - 40, y + 338, 18, 3, 1.5);
  ctx.fill();
  // Keypad: the lock the player will type into.
  const kp = LAYOUT.keypad;
  ctx.fillStyle = '#22292a';
  roundRect(ctx, kp.x - 8, kp.y - 10, kp.w + 16, kp.h + 46, 6);
  ctx.fill();
  ctx.strokeStyle = 'rgba(180,200,200,0.18)';
  ctx.lineWidth = 1.2;
  ctx.stroke();
  // LCD strip above the keys.
  ctx.fillStyle = '#0b1714';
  roundRect(ctx, kp.x + 4, kp.y - 2, kp.w - 8, 20, 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(120,220,180,0.22)';
  roundRect(ctx, kp.x + 6, kp.y, kp.w - 12, 16, 2);
  ctx.fill();
  paintText(ctx, '····', kp.x + kp.w / 2, kp.y + 13, 11, 'rgba(140,240,190,0.5)', {
    align: 'center',
    family: 'Courier New, monospace',
    weight: 700,
    shadow: false,
    tracking: 2,
  });
  // Key grid 3x4.
  const labels = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '*', '0', '#'];
  const kw = 16;
  const kh = 14;
  const gapX = 4;
  const gapY = 3;
  for (let i = 0; i < 12; i++) {
    const col = i % 3;
    const row = Math.floor(i / 3);
    const kx = kp.x + 4 + col * (kw + gapX);
    const ky = kp.y + 26 + row * (kh + gapY);
    ctx.fillStyle = '#3a4142';
    roundRect(ctx, kx, ky, kw, kh, 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(240,235,210,0.08)';
    ctx.fillRect(kx + 1, ky + 1, kw - 2, 2);
    paintText(ctx, labels[i], kx + kw / 2, ky + 11, 9, 'rgba(236,224,190,0.75)', {
      align: 'center',
      family: 'Courier New, monospace',
      weight: 700,
      shadow: false,
    });
  }
  // Notice plate under the keypad.
  paintText(ctx, 'CODE CHANGES NIGHTLY', kp.x + kp.w / 2, kp.y + kp.h + 26, 6.4, 'rgba(220,200,150,0.55)', {
    align: 'center',
    family: 'Georgia, serif',
    tracking: 0.8,
  });
  // A cold spill from the strip under the door.
  lightPool(ctx, x + w / 2, y + h + 6, 130, 'rgba(120,190,205,0.16)', 'rgba(120,190,205,0)');
  softShadow(ctx, x + w / 2, y + h + 4, w * 0.7, 20, 0.7);
  ctx.restore();
}

/** The door swung in: cold dawn, the sea, and the relief boat's lantern on the water. */
export function paintOpenDoorway(ctx, x, y, w, h) {
  ctx.save();
  ctx.fillStyle = '#0a1416';
  ctx.fillRect(x, y, w, h);
  const sky = ctx.createLinearGradient(0, y, 0, y + h * 0.62);
  sky.addColorStop(0, '#2a4756');
  sky.addColorStop(0.55, '#7f9c9a');
  sky.addColorStop(1, '#d9c6a0');
  ctx.fillStyle = sky;
  ctx.fillRect(x + 14, y + 14, w - 28, h * 0.62);
  const sea = ctx.createLinearGradient(0, y + h * 0.62, 0, y + h);
  sea.addColorStop(0, '#5d7b80');
  sea.addColorStop(1, '#16262c');
  ctx.fillStyle = sea;
  ctx.fillRect(x + 14, y + h * 0.62, w - 28, h * 0.38);
  // Horizon and a boat's lantern.
  const hy = y + h * 0.62;
  ctx.strokeStyle = 'rgba(30,44,48,0.6)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(x + 14, hy);
  ctx.lineTo(x + w - 14, hy);
  ctx.stroke();
  ctx.fillStyle = '#1c2a2c';
  ctx.beginPath();
  ctx.moveTo(x + w * 0.6, hy - 2);
  ctx.lineTo(x + w * 0.72, hy - 2);
  ctx.lineTo(x + w * 0.7, hy + 10);
  ctx.lineTo(x + w * 0.63, hy + 10);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = INK.lampCore;
  ctx.beginPath();
  ctx.arc(x + w * 0.66, hy - 8, 3, 0, Math.PI * 2);
  ctx.fill();
  lightPool(ctx, x + w * 0.66, hy - 8, 44, 'rgba(255,220,150,0.5)', 'rgba(255,220,150,0)');
  // The open door leaf, edge-on at the left of the opening.
  ctx.fillStyle = '#2f3d3f';
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + 16, y + 8);
  ctx.lineTo(x + 16, y + h - 8);
  ctx.lineTo(x, y + h);
  ctx.closePath();
  ctx.fill();
  // Light spilling across the threshold.
  lightPool(ctx, x + w / 2, y + h - 4, 160, 'rgba(240,210,150,0.22)', 'rgba(240,210,150,0)');
  ctx.restore();
}
