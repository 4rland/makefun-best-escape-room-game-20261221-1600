// props.js — every painted thing in the room except the door: the tide chart with its pencil
// rings, the stopped clock, the desk and its padlocked drawer, the dead radio, the logbook, the
// hook rack, the hanging lamp with its brass plate, the safe with its dial, chair, rug and cable.

import { INK, makeRng, vgrad, lightPool, softShadow, roundRect, paintText } from './palette.js';
import { LAYOUT } from './scene.js';
import { CLOCK_TIME, LAMP_NUMBER } from './puzzles.js';

/** Framed tide chart: the coast profile, its soundings, the high-water line, the Keeper's rings. */
export function paintChart(ctx) {
  const { x, y, w, h } = LAYOUT.chart;
  ctx.save();
  softShadow(ctx, x + w / 2, y + h + 10, 150, 18, 0.5);
  // Frame.
  ctx.fillStyle = '#1c1510';
  ctx.fillRect(x - 10, y - 10, w + 20, h + 20);
  ctx.fillStyle = '#3a2a1b';
  ctx.fillRect(x - 7, y - 7, w + 14, h + 14);
  ctx.fillStyle = 'rgba(198,160,104,0.30)';
  ctx.fillRect(x - 7, y - 7, w + 14, 2);
  // Paper, foxed.
  ctx.fillStyle = INK.paper;
  ctx.fillRect(x, y, w, h);
  const g = ctx.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, 'rgba(120,96,60,0.10)');
  g.addColorStop(0.5, 'rgba(120,96,60,0)');
  g.addColorStop(1, 'rgba(90,70,40,0.22)');
  ctx.fillStyle = g;
  ctx.fillRect(x, y, w, h);
  const r = makeRng(303);
  for (let i = 0; i < 26; i++) {
    ctx.fillStyle = `rgba(120,92,52,${0.05 + r() * 0.09})`;
    ctx.beginPath();
    ctx.ellipse(x + r() * w, y + r() * h, 4 + r() * 12, 3 + r() * 8, r() * 3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  // Title block.
  paintText(ctx, 'TIDE CHART', x + 14, y + 24, 15, INK.paperInk, { family: 'Georgia, serif', tracking: 1.6 });
  paintText(ctx, 'SIGNAL STATION 7 · NIGHT WATCH', x + 14, y + 40, 8.5, 'rgba(43,36,24,0.75)', {
    family: 'Georgia, serif',
    tracking: 1.1,
  });
  ctx.strokeStyle = 'rgba(43,36,24,0.45)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(x + 14, y + 48);
  ctx.lineTo(x + w - 14, y + 48);
  ctx.stroke();
  // Coast profile: land above, water below.
  const landY = y + 96;
  ctx.fillStyle = 'rgba(120,106,74,0.30)';
  ctx.beginPath();
  ctx.moveTo(x + 10, y + 58);
  ctx.lineTo(x + 10, landY - 12);
  for (let i = 0; i <= 12; i++) {
    const px = x + 10 + (i / 12) * (w - 20);
    const py = landY - 12 + Math.sin(i * 1.3) * 6 + (i === 7 ? 10 : 0);
    ctx.lineTo(px, py);
  }
  ctx.lineTo(x + w - 10, y + 58);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(43,36,24,0.75)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  for (let i = 0; i <= 12; i++) {
    const px = x + 10 + (i / 12) * (w - 20);
    const py = landY - 12 + Math.sin(i * 1.3) * 6 + (i === 7 ? 10 : 0);
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.stroke();
  // Water hatching.
  ctx.strokeStyle = 'rgba(52,74,86,0.30)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 15; i++) {
    const wy = landY + 14 + i * 6;
    ctx.beginPath();
    ctx.moveTo(x + 16, wy);
    ctx.lineTo(x + w - 16, wy);
    ctx.stroke();
  }
  // Soundings, with the Keeper's pencil rings on the three that matter: 6 · 2 · 9.
  const soundings = [
    { n: '4', px: x + 52, py: landY + 34, ring: false },
    { n: '6', px: x + 108, py: landY + 22, ring: true, order: 1 },
    { n: '2', px: x + 152, py: landY + 40, ring: true, order: 2 },
    { n: '9', px: x + 206, py: landY + 26, ring: true, order: 3 },
    { n: '3', px: x + 74, py: landY + 54, ring: false },
  ];
  for (const s of soundings) {
    paintText(ctx, s.n, s.px, s.py, 15, 'rgba(38,44,52,0.88)', { family: 'Courier New, monospace', weight: 700 });
    if (s.ring) {
      ctx.strokeStyle = 'rgba(150,96,52,0.85)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.ellipse(s.px + 4, s.py - 5, 15, 12, -0.24, 0, Math.PI * 2);
      ctx.stroke();
      // The pencil tick that orders the rings, small and easy to miss.
      ctx.strokeStyle = 'rgba(150,96,52,0.75)';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(s.px + 15, s.py - 16);
      ctx.lineTo(s.px + 21, s.py - 16);
      ctx.stroke();
      for (let k = 0; k < s.order; k++) {
        ctx.beginPath();
        ctx.moveTo(s.px + 16 + k * 3, s.py - 20);
        ctx.lineTo(s.px + 16 + k * 3, s.py - 13);
        ctx.stroke();
      }
    }
  }
  // High-water line, numbered.
  const hwY = landY - 34;
  ctx.strokeStyle = 'rgba(150,52,40,0.65)';
  ctx.lineWidth = 1.6;
  ctx.setLineDash([7, 5]);
  ctx.beginPath();
  ctx.moveTo(x + 14, hwY);
  ctx.lineTo(x + w - 14, hwY);
  ctx.stroke();
  ctx.setLineDash([]);
  paintText(ctx, 'HIGH WATER 14:00', x + 14, hwY - 6, 9.5, 'rgba(140,48,36,0.92)', {
    family: 'Courier New, monospace',
    weight: 700,
    tracking: 0.6,
  });
  paintText(ctx, 'LW 08:20', x + w - 74, hwY + 16, 8.5, 'rgba(43,36,24,0.7)', {
    family: 'Courier New, monospace',
  });
  // Tide curve along the bottom margin.
  ctx.strokeStyle = 'rgba(43,60,70,0.55)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  for (let i = 0; i <= 60; i++) {
    const cxp = x + 16 + (i / 60) * (w - 32);
    const cyp = y + h - 26 - Math.sin((i / 60) * Math.PI * 2 + 1.1) * 9;
    if (i === 0) ctx.moveTo(cxp, cyp);
    else ctx.lineTo(cxp, cyp);
  }
  ctx.stroke();
  paintText(ctx, '00       06       12       18       24', x + 18, y + h - 8, 8, 'rgba(43,36,24,0.55)', {
    family: 'Courier New, monospace',
  });
  // A thumbtack in the top corner.
  ctx.fillStyle = '#7a6a4a';
  ctx.beginPath();
  ctx.arc(x + w - 12, y + 10, 3.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.restore();
}

/** The stopped clock, glass and all. */
export function paintClock(ctx, t) {
  const { cx, cy, r } = LAYOUT.clock;
  ctx.save();
  softShadow(ctx, cx + 6, cy + 10, r * 1.2, r * 1.1, 0.35);
  ctx.fillStyle = '#191310';
  ctx.beginPath();
  ctx.arc(cx, cy, r + 7, 0, Math.PI * 2);
  ctx.fill();
  const rim = ctx.createLinearGradient(cx - r, cy - r, cx + r, cy + r);
  rim.addColorStop(0, '#e6c987');
  rim.addColorStop(0.5, '#9c7a37');
  rim.addColorStop(1, '#5b4520');
  ctx.fillStyle = rim;
  ctx.beginPath();
  ctx.arc(cx, cy, r + 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e6ddc2';
  ctx.beginPath();
  ctx.arc(cx, cy, r - 3, 0, Math.PI * 2);
  ctx.fill();
  const shade = ctx.createRadialGradient(cx - 12, cy - 14, 4, cx, cy, r);
  shade.addColorStop(0, 'rgba(255,252,238,0.55)');
  shade.addColorStop(1, 'rgba(120,110,86,0.45)');
  ctx.fillStyle = shade;
  ctx.beginPath();
  ctx.arc(cx, cy, r - 3, 0, Math.PI * 2);
  ctx.fill();
  // Numerals.
  for (let i = 1; i <= 12; i++) {
    const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
    const nx = cx + Math.cos(a) * (r - 18);
    const ny = cy + Math.sin(a) * (r - 18);
    paintText(ctx, String(i), nx, ny + 4, 11, '#2b2418', {
      align: 'center',
      family: 'Georgia, serif',
      weight: 700,
      shadow: false,
    });
  }
  for (let i = 0; i < 60; i++) {
    const a = (i / 60) * Math.PI * 2;
    const inner = i % 5 === 0 ? r - 11 : r - 8;
    ctx.strokeStyle = i % 5 === 0 ? 'rgba(43,36,24,0.6)' : 'rgba(43,36,24,0.28)';
    ctx.lineWidth = i % 5 === 0 ? 1.6 : 0.8;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * inner, cy + Math.sin(a) * inner);
    ctx.lineTo(cx + Math.cos(a) * (r - 5), cy + Math.sin(a) * (r - 5));
    ctx.stroke();
  }
  // Hands stopped at 9:10: a short thick hour hand and a long fine minute hand, so the two
  // never read as each other at contact-sheet size.
  const hAng = ((CLOCK_TIME.hour % 12) / 12) * Math.PI * 2 - Math.PI / 2 + 0.06;
  const mAng = (CLOCK_TIME.minute / 60) * Math.PI * 2 - Math.PI / 2;
  ctx.strokeStyle = '#1d1710';
  ctx.lineCap = 'round';
  ctx.lineWidth = 6.4;
  ctx.beginPath();
  ctx.moveTo(cx - Math.cos(hAng) * 4, cy - Math.sin(hAng) * 4);
  ctx.lineTo(cx + Math.cos(hAng) * (r * 0.42), cy + Math.sin(hAng) * (r * 0.42));
  ctx.stroke();
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(cx - Math.cos(mAng) * 8, cy - Math.sin(mAng) * 8);
  ctx.lineTo(cx + Math.cos(mAng) * (r * 0.78), cy + Math.sin(mAng) * (r * 0.78));
  ctx.stroke();
  ctx.fillStyle = '#7a2f26';
  ctx.beginPath();
  ctx.arc(cx, cy, 3.6, 0, Math.PI * 2);
  ctx.fill();
  // Glass: one bright reflection plus the room's dim glint.
  const gl = ctx.createLinearGradient(cx - r, cy - r, cx + r * 0.4, cy + r * 0.3);
  gl.addColorStop(0, 'rgba(255,255,255,0.16)');
  gl.addColorStop(0.5, 'rgba(255,255,255,0.02)');
  gl.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = gl;
  ctx.beginPath();
  ctx.arc(cx, cy, r - 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = `rgba(255,235,190,${0.05 + Math.sin(t * 0.7) * 0.02})`;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(cx, cy, r - 3, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

/** The desk: top, two drawers, the padlocked one, and the wood showing through its varnish. */
export function paintDesk(ctx, state) {
  const { x, y, w, h } = LAYOUT.desk;
  ctx.save();
  softShadow(ctx, x + w / 2, y + h + 6, 200, 26, 0.85);
  // Top slab in perspective.
  ctx.fillStyle = '#3b2717';
  ctx.beginPath();
  ctx.moveTo(x - 12, y - 18);
  ctx.lineTo(x + w + 12, y - 18);
  ctx.lineTo(x + w + 2, y + 10);
  ctx.lineTo(x - 2, y + 10);
  ctx.closePath();
  ctx.fill();
  const top = ctx.createLinearGradient(0, y - 18, 0, y + 10);
  top.addColorStop(0, 'rgba(190,140,90,0.45)');
  top.addColorStop(0.4, 'rgba(120,80,48,0.25)');
  top.addColorStop(1, 'rgba(40,26,16,0.6)');
  ctx.fillStyle = top;
  ctx.beginPath();
  ctx.moveTo(x - 12, y - 18);
  ctx.lineTo(x + w + 12, y - 18);
  ctx.lineTo(x + w + 2, y + 10);
  ctx.lineTo(x - 2, y + 10);
  ctx.closePath();
  ctx.fill();
  // Front body.
  const body = ctx.createLinearGradient(x, y, x + w, y + h);
  body.addColorStop(0, '#33200f');
  body.addColorStop(0.5, '#422a16');
  body.addColorStop(1, '#28180c');
  ctx.fillStyle = body;
  ctx.fillRect(x, y + 6, w, h - 6);
  // Wood grain.
  const r = makeRng(515);
  for (let i = 0; i < 22; i++) {
    ctx.strokeStyle = `rgba(${20 + Math.floor(r() * 30)},${12 + Math.floor(r() * 16)},${6},${0.18 + r() * 0.2})`;
    ctx.lineWidth = 0.8 + r() * 1.4;
    const gy = y + 12 + r() * (h - 20);
    ctx.beginPath();
    ctx.moveTo(x + 4, gy);
    ctx.bezierCurveTo(x + w * 0.3, gy - 3 + r() * 6, x + w * 0.7, gy + 3 - r() * 6, x + w - 4, gy);
    ctx.stroke();
  }
  // Drawer seams.
  ctx.strokeStyle = 'rgba(10,6,3,0.8)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x + 10, y + 26);
  ctx.lineTo(x + w - 10, y + 26);
  ctx.moveTo(x + 10, y + 62);
  ctx.lineTo(x + w - 10, y + 62);
  ctx.stroke();
  // Left-hand drawer front with a brass pull.
  ctx.fillStyle = 'rgba(255,220,170,0.05)';
  ctx.fillRect(x + 14, y + 30, w * 0.42, 28);
  ctx.fillStyle = '#b08c46';
  roundRect(ctx, x + 34, y + 40, 34, 6, 2);
  ctx.fill();
  // The locked drawer front.
  const dx = 430;
  const dy = 448;
  const dw = 180;
  const dh = 62;
  ctx.fillStyle = 'rgba(0,0,0,0.24)';
  ctx.fillRect(dx, dy, dw, dh);
  ctx.strokeStyle = 'rgba(12,7,3,0.85)';
  ctx.lineWidth = 2;
  ctx.strokeRect(dx + 0.5, dy + 0.5, dw - 1, dh - 1);
  ctx.fillStyle = 'rgba(214,170,110,0.10)';
  ctx.fillRect(dx + 2, dy + 2, dw - 4, 3);
  if (state.padlockOpen) {
    // Drawer pulled out: a dark gap and the page inside it.
    ctx.fillStyle = '#0a0805';
    ctx.fillRect(dx + 4, dy + 4, dw - 8, dh - 8);
    ctx.fillStyle = '#cbb98f';
    ctx.beginPath();
    ctx.moveTo(dx + 26, dy + 16);
    ctx.lineTo(dx + dw - 24, dy + 12);
    ctx.lineTo(dx + dw - 20, dy + dh - 14);
    ctx.lineTo(dx + 24, dy + dh - 10);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(70,56,34,0.6)';
    ctx.lineWidth = 1;
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(dx + 36, dy + 24 + i * 8);
      ctx.lineTo(dx + dw - 40, dy + 22 + i * 8);
      ctx.stroke();
    }
  } else {
    // Hasp and padlock.
    ctx.fillStyle = '#5d5a4c';
    ctx.fillRect(dx + dw / 2 - 16, dy - 6, 32, 14);
    ctx.fillStyle = '#8f8a72';
    ctx.fillRect(dx + dw / 2 - 14, dy - 4, 28, 4);
    const px = LAYOUT.padlock.x;
    const py = LAYOUT.padlock.y;
    ctx.strokeStyle = '#b9b3a0';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(px + 24, py + 12, 11, Math.PI, 0);
    ctx.stroke();
    const bodyGrad = ctx.createLinearGradient(px, py + 10, px + 48, py + 44);
    bodyGrad.addColorStop(0, '#c9b16a');
    bodyGrad.addColorStop(0.5, '#8d7434');
    bodyGrad.addColorStop(1, '#584a1e');
    ctx.fillStyle = bodyGrad;
    roundRect(ctx, px + 4, py + 12, 40, 32, 5);
    ctx.fill();
    ctx.strokeStyle = 'rgba(24,20,10,0.7)';
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.fillStyle = '#2a2416';
    ctx.beginPath();
    ctx.arc(px + 24, py + 26, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(px + 22.5, py + 26, 3, 10);
  }
  // Desk legs.
  ctx.fillStyle = '#1d120a';
  ctx.fillRect(x + 8, y + h - 54, 18, 56);
  ctx.fillRect(x + w - 26, y + h - 54, 18, 56);
  ctx.restore();
}

/** The dead radio on the desk, its dial glass catching the lamp. */
export function paintRadio(ctx) {
  const { x, y, w, h } = LAYOUT.radio;
  ctx.save();
  softShadow(ctx, x + w / 2, y + h + 2, 60, 10, 0.7);
  const body = ctx.createLinearGradient(x, y, x + w, y + h);
  body.addColorStop(0, '#4a4436');
  body.addColorStop(0.6, '#2f2b22');
  body.addColorStop(1, '#1c1a14');
  ctx.fillStyle = body;
  roundRect(ctx, x, y, w, h, 4);
  ctx.fill();
  ctx.strokeStyle = 'rgba(10,9,6,0.8)';
  ctx.lineWidth = 1.6;
  ctx.stroke();
  // Speaker grille.
  ctx.strokeStyle = 'rgba(190,175,140,0.28)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 7; i++) {
    ctx.beginPath();
    ctx.moveTo(x + 9, y + 14 + i * 6);
    ctx.lineTo(x + 46, y + 14 + i * 6);
    ctx.stroke();
  }
  // Dial window.
  ctx.fillStyle = '#141a16';
  roundRect(ctx, x + 52, y + 12, 32, 26, 3);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,206,120,0.30)';
  roundRect(ctx, x + 54, y + 14, 28, 22, 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,225,170,0.55)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(x + 61, y + 20);
  ctx.lineTo(x + 61, y + 30);
  ctx.stroke();
  paintText(ctx, '31', x + 68, y + 31, 9, 'rgba(255,232,190,0.8)', {
    family: 'Courier New, monospace',
    weight: 700,
    shadow: false,
  });
  // Knobs.
  for (const kx of [x + 58, x + 72]) {
    ctx.fillStyle = '#191712';
    ctx.beginPath();
    ctx.arc(kx, y + h - 16, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(210,190,150,0.35)';
    ctx.lineWidth = 1;
    ctx.stroke();
  }
  ctx.restore();
}

/** The open logbook lying on the desk. */
export function paintLogbook(ctx) {
  const { x, y, w, h } = LAYOUT.logbook;
  ctx.save();
  ctx.fillStyle = '#241a10';
  roundRect(ctx, x, y, w, h + 4, 3);
  ctx.fill();
  ctx.fillStyle = '#cdbb92';
  ctx.beginPath();
  ctx.moveTo(x + 3, y + 3);
  ctx.lineTo(x + w - 3, y + 2);
  ctx.lineTo(x + w - 5, y + h);
  ctx.lineTo(x + 4, y + h + 1);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(60,48,30,0.55)';
  ctx.lineWidth = 0.9;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(x + 10, y + 10 + i * 7);
    ctx.lineTo(x + w - 12, y + 9 + i * 7);
    ctx.stroke();
  }
  ctx.restore();
}

/** Three brass hooks on a plaque; the spare key hangs from the middle one until it is taken. */
export function paintHookRack(ctx, state) {
  const { x, y, w, h } = LAYOUT.hooks;
  ctx.save();
  ctx.fillStyle = '#241a11';
  roundRect(ctx, x, y, w, h, 4);
  ctx.fill();
  ctx.strokeStyle = 'rgba(160,120,70,0.25)';
  ctx.lineWidth = 1;
  ctx.stroke();
  paintText(ctx, 'KEYS', x + w / 2, y + 13, 7.5, 'rgba(214,178,120,0.55)', {
    align: 'center',
    family: 'Georgia, serif',
    tracking: 1.4,
  });
  for (let i = 0; i < 3; i++) {
    const hx = x + 18 + i * 24;
    const hy = y + 34;
    ctx.strokeStyle = '#b3924c';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(hx, hy);
    ctx.lineTo(hx, hy + 12);
    ctx.arc(hx + 4, hy + 14, 4, Math.PI, 0, true);
    ctx.stroke();
    if (i !== 1) {
      // Two ordinary keys stay on the outer hooks: the spare is the one worth noticing.
      ctx.fillStyle = '#8d8a76';
      roundRect(ctx, hx - 3, hy + 18, 6, 12, 1.5);
      ctx.fill();
    }
  }
  if (!state.keyTaken) {
    const k = LAYOUT.key;
    ctx.save();
    ctx.translate(k.x + k.w / 2, k.y + k.h / 2);
    ctx.rotate(0.12);
    const shear = ctx.createLinearGradient(-14, -20, 16, 20);
    shear.addColorStop(0, '#f2dc9c');
    shear.addColorStop(0.45, '#c39b45');
    shear.addColorStop(1, '#6d5420');
    ctx.fillStyle = shear;
    ctx.beginPath();
    ctx.arc(0, -12, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#101312';
    ctx.beginPath();
    ctx.arc(0, -12, 3.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = shear;
    roundRect(ctx, -3, -6, 6, 28, 1.5);
    ctx.fill();
    ctx.fillRect(3, 14, 8, 4);
    ctx.fillRect(3, 20, 6, 4);
    ctx.restore();
    // A glint that reads even at contact-sheet size.
    ctx.globalAlpha = 0.55 + Math.sin(state.clockT * 2.1) * 0.25;
    ctx.fillStyle = 'rgba(255,244,200,0.75)';
    ctx.beginPath();
    ctx.ellipse(k.x + 26, k.y + 8, 4, 2, -0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  }
  ctx.restore();
}

/** The hanging oil lamp with its brass plate naming the lamp's number. */
export function paintLamp(ctx, t) {
  const { cx, shadeY, plateX, plateY } = LAYOUT.lamp;
  ctx.save();
  // Chain.
  ctx.strokeStyle = '#2a2620';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(cx, 0);
  ctx.lineTo(cx, shadeY);
  ctx.stroke();
  for (let yy = 4; yy < shadeY; yy += 9) {
    ctx.strokeStyle = 'rgba(150,132,96,0.4)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.ellipse(cx, yy, 3, 4.5, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  // Enamel shade.
  const shade = ctx.createLinearGradient(cx - 44, shadeY, cx + 44, shadeY + 50);
  shade.addColorStop(0, '#3f5a4c');
  shade.addColorStop(0.5, '#26403a');
  shade.addColorStop(1, '#16251f');
  ctx.fillStyle = shade;
  ctx.beginPath();
  ctx.moveTo(cx - 12, shadeY);
  ctx.lineTo(cx + 12, shadeY);
  ctx.quadraticCurveTo(cx + 52, shadeY + 30, cx + 44, shadeY + 48);
  ctx.lineTo(cx - 44, shadeY + 48);
  ctx.quadraticCurveTo(cx - 52, shadeY + 30, cx - 12, shadeY);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(190,220,190,0.16)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(cx - 44, shadeY + 47);
  ctx.lineTo(cx + 44, shadeY + 47);
  ctx.stroke();
  // Chimney and the flame inside it.
  ctx.fillStyle = 'rgba(255,240,200,0.20)';
  ctx.beginPath();
  ctx.ellipse(cx, shadeY + 60, 15, 22, 0, 0, Math.PI * 2);
  ctx.fill();
  const flick = 0.82 + Math.sin(t * 6.1) * 0.06 + Math.sin(t * 11.3) * 0.04;
  const flame = ctx.createRadialGradient(cx, shadeY + 62, 1, cx, shadeY + 62, 22 * flick);
  flame.addColorStop(0, INK.lampCore);
  flame.addColorStop(0.4, 'rgba(255,190,100,0.85)');
  flame.addColorStop(1, 'rgba(255,150,60,0)');
  ctx.fillStyle = flame;
  ctx.beginPath();
  ctx.arc(cx, shadeY + 62, 22 * flick, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff6df';
  ctx.beginPath();
  ctx.ellipse(cx, shadeY + 62, 3.2, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  // Glass.
  ctx.strokeStyle = 'rgba(210,235,235,0.22)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.ellipse(cx, shadeY + 60, 16, 23, 0, 0, Math.PI * 2);
  ctx.stroke();
  // The light the lamp throws on the wall behind it.
  lightPool(ctx, cx, shadeY + 74, 250, 'rgba(255,180,94,0.20)', 'rgba(255,180,94,0)');
  // Brass plate under the lamp.
  ctx.fillStyle = '#8a6c2e';
  roundRect(ctx, plateX, plateY, 90, 26, 3);
  ctx.fill();
  const pg = ctx.createLinearGradient(plateX, plateY, plateX, plateY + 26);
  pg.addColorStop(0, 'rgba(246,220,150,0.55)');
  pg.addColorStop(1, 'rgba(60,44,16,0.35)');
  ctx.fillStyle = pg;
  roundRect(ctx, plateX, plateY, 90, 26, 3);
  ctx.fill();
  ctx.strokeStyle = 'rgba(30,24,10,0.65)';
  ctx.lineWidth = 1;
  ctx.stroke();
  paintText(ctx, `LAMP No. ${LAMP_NUMBER}`, plateX + 45, plateY + 17, 11, '#221a0c', {
    align: 'center',
    family: 'Courier New, monospace',
    weight: 700,
    shadow: false,
    tracking: 0.4,
  });
  ctx.restore();
}

/** The wall safe: recessed box, dial, bolts; open it and the card shows inside. */
export function paintSafe(ctx, state) {
  const { x, y, w, h } = LAYOUT.safe;
  ctx.save();
  // Recess.
  ctx.fillStyle = '#0a1112';
  ctx.fillRect(x - 8, y - 8, w + 16, h + 16);
  ctx.strokeStyle = '#2b3a3c';
  ctx.lineWidth = 2;
  ctx.strokeRect(x - 6, y - 6, w + 12, h + 12);
  if (state.safeOpen) {
    // Open: dark interior, the folded card, the door swung to the left.
    ctx.fillStyle = '#141e20';
    ctx.fillRect(x, y, w, h);
    const inner = ctx.createLinearGradient(x, y, x, y + h);
    inner.addColorStop(0, 'rgba(0,0,0,0.6)');
    inner.addColorStop(1, 'rgba(0,0,0,0.15)');
    ctx.fillStyle = inner;
    ctx.fillRect(x, y, w, h);
    ctx.save();
    ctx.translate(x + w * 0.52, y + h * 0.58);
    ctx.rotate(-0.14);
    ctx.fillStyle = '#e2d6b4';
    ctx.fillRect(-38, -22, 76, 44);
    ctx.fillStyle = 'rgba(120,96,60,0.35)';
    ctx.fillRect(-38, -22, 76, 3);
    ctx.strokeStyle = 'rgba(70,54,32,0.75)';
    ctx.lineWidth = 1;
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(-28, -10 + i * 8);
      ctx.lineTo(28, -12 + i * 8);
      ctx.stroke();
    }
    ctx.fillStyle = INK.redSeal;
    ctx.beginPath();
    ctx.arc(24, 12, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    // The door, swung open to the left, still holding its dial.
    ctx.save();
    ctx.translate(x - 4, y);
    ctx.fillStyle = '#31403f';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(-30, 12);
    ctx.lineTo(-30, h - 10);
    ctx.lineTo(0, h);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.6)';
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.restore();
  } else {
    // Closed steel door, brushed.
    const steel = ctx.createLinearGradient(x, y, x + w, y + h);
    steel.addColorStop(0, '#43524f');
    steel.addColorStop(0.45, '#2e3b3a');
    steel.addColorStop(1, '#1d2726');
    ctx.fillStyle = steel;
    ctx.fillRect(x, y, w, h);
    const r = makeRng(979);
    for (let i = 0; i < 40; i++) {
      ctx.strokeStyle = `rgba(220,235,230,${0.02 + r() * 0.03})`;
      ctx.lineWidth = 0.8;
      const sy = y + r() * h;
      ctx.beginPath();
      ctx.moveTo(x + 2, sy);
      ctx.lineTo(x + w - 2, sy + r() * 2);
      ctx.stroke();
    }
    // Rust creeping from a corner.
    const rust = ctx.createRadialGradient(x + w - 18, y + h - 16, 2, x + w - 18, y + h - 16, 48);
    rust.addColorStop(0, 'rgba(138,74,44,0.42)');
    rust.addColorStop(1, 'rgba(138,74,44,0)');
    ctx.fillStyle = rust;
    ctx.fillRect(x, y, w, h);
    // Rivets.
    for (const [rx, ry] of [[12, 12], [w - 12, 12], [12, h - 12], [w - 12, h - 12]]) {
      ctx.fillStyle = '#5d6d69';
      ctx.beginPath();
      ctx.arc(x + rx, y + ry, 3.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(0,0,0,0.5)';
      ctx.beginPath();
      ctx.arc(x + rx + 1, y + ry + 1, 1.6, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = 'rgba(0,0,0,0.35)';
    ctx.lineWidth = 2;
    ctx.strokeRect(x + 6, y + 6, w - 12, h - 12);
    // Handle.
    ctx.strokeStyle = '#8e9a92';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(x + w - 24, y + h * 0.5);
    ctx.lineTo(x + w - 24, y + h * 0.5 + 26);
    ctx.stroke();
    ctx.fillStyle = '#b3bdb2';
    ctx.beginPath();
    ctx.arc(x + w - 24, y + h * 0.5 + 26, 4.4, 0, Math.PI * 2);
    ctx.fill();
  }
  // The dial: always on the closed door's face, and on the open door's inner face it stays visible
  // in spirit through the read-out panel the overlay draws.
  if (!state.safeOpen) {
    const dcx = x + w * 0.42;
    const dcy = y + h * 0.46;
    const dr = 36;
    ctx.fillStyle = '#1b1d18';
    ctx.beginPath();
    ctx.arc(dcx, dcy, dr + 5, 0, Math.PI * 2);
    ctx.fill();
    const brass = ctx.createRadialGradient(dcx - 8, dcy - 10, 3, dcx, dcy, dr);
    brass.addColorStop(0, '#f4dfa2');
    brass.addColorStop(0.45, '#c8a350');
    brass.addColorStop(1, '#6b5220');
    ctx.fillStyle = brass;
    ctx.beginPath();
    ctx.arc(dcx, dcy, dr, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(30,24,10,0.6)';
    ctx.lineWidth = 1;
    ctx.stroke();
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
      paintText(ctx, String(i), dcx + Math.cos(a) * (dr - 9), dcy + Math.sin(a) * (dr - 9) + 3.5, 10, '#1f1a0e', {
        align: 'center',
        family: 'Courier New, monospace',
        weight: 700,
        shadow: false,
      });
    }
    ctx.fillStyle = '#241d10';
    ctx.beginPath();
    ctx.arc(dcx, dcy, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#efe0b4';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(dcx, dcy);
    ctx.lineTo(dcx + 4, dcy - 20);
    ctx.stroke();
    // The span of the dial's three recorded turns.
    if (state.dialInput.length > 0) {
      paintText(ctx, state.dialInput.join('·'), dcx, dcy + dr + 18, 11, 'rgba(240,220,170,0.85)', {
        align: 'center',
        family: 'Courier New, monospace',
        weight: 700,
      });
    }
  }
  ctx.restore();
}

/** A wooden stool by the window end of the desk, and the coil of cable on the boards. */
export function paintChairAndFloorClutter(ctx) {
  ctx.save();
  // Stool: seat, four legs, a low stretcher. Kept below the window sill so it stands on the floor.
  softShadow(ctx, 232, 556, 46, 10, 0.75);
  ctx.fillStyle = '#2a1b11';
  ctx.beginPath();
  ctx.moveTo(196, 466);
  ctx.lineTo(272, 462);
  ctx.lineTo(276, 476);
  ctx.lineTo(192, 480);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(210,160,105,0.16)';
  ctx.beginPath();
  ctx.moveTo(196, 466);
  ctx.lineTo(272, 462);
  ctx.lineTo(272, 466);
  ctx.lineTo(196, 470);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#1c1109';
  for (const [lx, top, bot] of [[200, 478, 554], [268, 474, 550], [210, 480, 540], [258, 476, 536]]) {
    ctx.beginPath();
    ctx.moveTo(lx, top);
    ctx.lineTo(lx + 7, top);
    ctx.lineTo(lx + (lx < 230 ? 3 : 10), bot);
    ctx.lineTo(lx + (lx < 230 ? -4 : 3), bot);
    ctx.closePath();
    ctx.fill();
  }
  ctx.strokeStyle = '#1c1109';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(204, 520);
  ctx.lineTo(268, 516);
  ctx.stroke();
  // Coil of cable on the floor, clear of the rug's corner.
  ctx.strokeStyle = '#12100c';
  ctx.lineWidth = 5;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.ellipse(806, 610 + i * 3, 40 - i * 4, 13 - i * 2, 0.12, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(180,150,100,0.10)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.ellipse(806, 608, 40, 13, 0.12, 0, Math.PI * 2);
  ctx.stroke();
  // A tin bucket left by the door.
  ctx.fillStyle = '#333d3f';
  ctx.beginPath();
  ctx.moveTo(968, 596);
  ctx.lineTo(1012, 596);
  ctx.lineTo(1006, 652);
  ctx.lineTo(974, 652);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(190,210,210,0.20)';
  ctx.beginPath();
  ctx.ellipse(990, 596, 22, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(200,220,220,0.25)';
  ctx.lineWidth = 1.4;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(990, 596, 22, Math.PI, 0);
  ctx.stroke();
  ctx.restore();
}

/** The worn rug the desk stands on. */
export function paintRug(ctx) {
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(340, 568);
  ctx.lineTo(700, 560);
  ctx.lineTo(766, 650);
  ctx.lineTo(286, 656);
  ctx.closePath();
  const g = ctx.createLinearGradient(300, 560, 760, 650);
  g.addColorStop(0, '#4a2420');
  g.addColorStop(0.5, '#5b2c24');
  g.addColorStop(1, '#2f1a17');
  ctx.fillStyle = g;
  ctx.fill();
  ctx.save();
  ctx.clip();
  ctx.strokeStyle = 'rgba(206,168,110,0.20)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 5; i++) {
    ctx.beginPath();
    ctx.moveTo(310 + i * 8, 560 + i * 4);
    ctx.lineTo(752 - i * 6, 556 + i * 4);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(20,10,8,0.4)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 12; i++) {
    ctx.beginPath();
    ctx.moveTo(300 + i * 40, 560);
    ctx.lineTo(292 + i * 42, 656);
    ctx.stroke();
  }
  ctx.restore();
  ctx.restore();
}
