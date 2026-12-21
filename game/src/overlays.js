// overlays.js — the four close-up views the room opens into: the drawer, the tide chart and the
// papers, the safe dial, and the door keypad. Each panel draws itself and reports where its
// buttons are, so interact.js can route a click without knowing the artwork.

import { INK, makeRng, roundRect, paintText, lightPool } from './palette.js';
import { SAFE_CODE, TEXTS, ITEM_NAMES } from './puzzles.js';

const PANELS = {
  drawer: { x: 282, y: 132, w: 716, h: 452 },
  paper: { x: 300, y: 74, w: 680, h: 572 },
  dial: { x: 318, y: 88, w: 644, h: 544 },
  keypad: { x: 404, y: 62, w: 472, h: 596 },
  win: { x: 262, y: 158, w: 756, h: 404 },
};

export function panelOf(kind) {
  return PANELS[kind] ?? PANELS.paper;
}

function closeBox(p) {
  return { x: p.x + p.w - 50, y: p.y + 12, w: 36, h: 36 };
}

/** Shared frame: dim the room, lay a painted card down, title it, and draw the close cross. */
function frame(ctx, p, title, kicker) {
  ctx.save();
  ctx.fillStyle = 'rgba(4,9,10,0.72)';
  ctx.fillRect(0, 0, 1280, 720);
  // Panel body: dark card with a brass hairline.
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.7)';
  ctx.shadowBlur = 40;
  ctx.shadowOffsetY = 16;
  ctx.fillStyle = '#161f20';
  roundRect(ctx, p.x, p.y, p.w, p.h, 8);
  ctx.fill();
  ctx.restore();
  const g = ctx.createLinearGradient(p.x, p.y, p.x, p.y + p.h);
  g.addColorStop(0, 'rgba(255,220,160,0.06)');
  g.addColorStop(0.4, 'rgba(255,220,160,0.01)');
  g.addColorStop(1, 'rgba(0,0,0,0.18)');
  ctx.fillStyle = g;
  roundRect(ctx, p.x, p.y, p.w, p.h, 8);
  ctx.fill();
  ctx.strokeStyle = 'rgba(198,162,94,0.42)';
  ctx.lineWidth = 1.2;
  roundRect(ctx, p.x + 0.5, p.y + 0.5, p.w - 1, p.h - 1, 8);
  ctx.stroke();
  if (kicker) {
    paintText(ctx, kicker, p.x + 26, p.y + 30, 9.5, 'rgba(198,162,94,0.7)', {
      family: 'Georgia, serif',
      tracking: 1.8,
    });
  }
  paintText(ctx, title, p.x + 26, p.y + 58, 21, INK.bone, { family: 'Georgia, serif' });
  ctx.strokeStyle = 'rgba(198,162,94,0.22)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(p.x + 26, p.y + 74);
  ctx.lineTo(p.x + p.w - 26, p.y + 74);
  ctx.stroke();
  // Close cross.
  const c = closeBox(p);
  ctx.strokeStyle = 'rgba(220,205,170,0.55)';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(c.x + 8, c.y + 8);
  ctx.lineTo(c.x + c.w - 8, c.y + c.h - 8);
  ctx.moveTo(c.x + c.w - 8, c.y + 8);
  ctx.lineTo(c.x + 8, c.y + c.h - 8);
  ctx.stroke();
  paintText(ctx, 'ESC', c.x + c.w / 2, c.y + c.h + 12, 7, 'rgba(190,180,150,0.4)', {
    align: 'center',
    family: 'Courier New, monospace',
  });
  ctx.restore();
}

/** The drawer pulled out: the Keeper's page, a pencil, and a smell of cold brass. */
export function drawDrawer(ctx, state) {
  const p = PANELS.drawer;
  frame(ctx, p, 'The drawer', 'DESK · LOCKED DRAWER');
  ctx.save();
  // Drawer box in three-quarter view.
  const dx = p.x + 30;
  const dy = p.y + 104;
  const dw = p.w - 60;
  const dh = 250;
  ctx.fillStyle = '#241709';
  roundRect(ctx, dx, dy, dw, dh, 4);
  ctx.fill();
  const inner = ctx.createLinearGradient(dx, dy, dx, dy + dh);
  inner.addColorStop(0, '#0b0704');
  inner.addColorStop(1, '#3a2614');
  ctx.fillStyle = inner;
  roundRect(ctx, dx + 8, dy + 8, dw - 16, dh - 16, 3);
  ctx.fill();
  // The page lying in the drawer.
  ctx.save();
  ctx.translate(dx + dw * 0.42, dy + dh * 0.52);
  ctx.rotate(-0.06);
  ctx.shadowColor = 'rgba(0,0,0,0.6)';
  ctx.shadowBlur = 12;
  ctx.fillStyle = INK.paper;
  ctx.fillRect(-132, -78, 264, 156);
  ctx.shadowBlur = 0;
  ctx.strokeStyle = 'rgba(120,98,62,0.5)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 7; i++) {
    ctx.beginPath();
    ctx.moveTo(-112, -54 + i * 16);
    ctx.lineTo(104, -56 + i * 16);
    ctx.stroke();
  }
  paintText(ctx, "Keeper's page", -112, -62, 12, INK.paperInk, { family: 'Georgia, serif' });
  paintText(ctx, 'circled soundings — read down the tide line', -112, 44, 8.4, 'rgba(70,56,34,0.8)', {
    family: 'Georgia, serif',
  });
  // The pencil rings, echoing the chart.
  ctx.strokeStyle = 'rgba(150,96,52,0.9)';
  ctx.lineWidth = 1.6;
  for (const [ox, oy] of [[56, -14], [78, 2], [98, -10]]) {
    ctx.beginPath();
    ctx.ellipse(ox, oy, 10, 8, -0.2, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
  // Pencil.
  ctx.save();
  ctx.translate(dx + dw * 0.72, dy + dh * 0.82);
  ctx.rotate(0.34);
  ctx.fillStyle = '#c8a13f';
  ctx.fillRect(-54, -4, 96, 8);
  ctx.fillStyle = '#e8d6a2';
  ctx.beginPath();
  ctx.moveTo(42, -4);
  ctx.lineTo(58, 0);
  ctx.lineTo(42, 4);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#2a2318';
  ctx.beginPath();
  ctx.moveTo(54, -1.4);
  ctx.lineTo(60, 0);
  ctx.lineTo(54, 1.4);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#a23b2f';
  ctx.fillRect(-58, -4.4, 8, 8.8);
  ctx.restore();
  // Caption and the button that takes the page.
  paintText(ctx, TEXTS.drawerPage, p.x + 30, p.y + 386, 12.5, 'rgba(230,220,196,0.9)', {
    family: 'Georgia, serif',
  });
  const taken = state.inventory.includes(ITEM_NAMES.logPage);
  const btn = drawerButton(state);
  ctx.fillStyle = taken ? 'rgba(70,86,80,0.5)' : 'rgba(120,92,44,0.85)';
  roundRect(ctx, btn.x, btn.y, btn.w, btn.h, 4);
  ctx.fill();
  ctx.strokeStyle = 'rgba(240,214,160,0.5)';
  ctx.lineWidth = 1;
  ctx.stroke();
  paintText(ctx, taken ? 'Page in hand' : 'Take the page', btn.x + btn.w / 2, btn.y + 24, 13, INK.bone, {
    align: 'center',
    family: 'Georgia, serif',
  });
  ctx.restore();
}

export function drawerButton() {
  const p = PANELS.drawer;
  return { x: p.x + p.w - 210, y: p.y + 356, w: 178, h: 38 };
}

/** Big paper reader: the chart, the log page, or the standing order. */
export function drawPaper(ctx, state, which) {
  const p = PANELS.paper;
  const titles = {
    chart: 'Tide chart',
    log: 'Log page',
    order: 'Standing order 47',
  };
  const kickers = {
    chart: 'WALL · STATION 7',
    log: "DESK · KEEPER'S LOG",
    order: 'SAFE · FOLDED CARD',
  };
  frame(ctx, p, titles[which], kickers[which]);
  ctx.save();
  if (which === 'chart') {
    drawBigChart(ctx, p);
  } else {
    // A sheet of paper in the panel, foxed, with handwriting ruled faintly.
    const px = p.x + 34;
    const py = p.y + 96;
    const pw = p.w - 68;
    const ph = p.h - 150;
    ctx.fillStyle = INK.paper;
    roundRect(ctx, px, py, pw, ph, 2);
    ctx.fill();
    const r = makeRng(which === 'log' ? 31 : 77);
    for (let i = 0; i < 22; i++) {
      ctx.fillStyle = `rgba(130,100,58,${0.05 + r() * 0.08})`;
      ctx.beginPath();
      ctx.ellipse(px + r() * pw, py + r() * ph, 3 + r() * 14, 2 + r() * 9, r() * 3, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = 'rgba(80,104,120,0.22)';
    ctx.lineWidth = 1;
    for (let i = 0; i < Math.floor(ph / 26); i++) {
      ctx.beginPath();
      ctx.moveTo(px + 18, py + 26 + i * 26);
      ctx.lineTo(px + pw - 18, py + 26 + i * 26);
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(150,50,40,0.35)';
    ctx.fillRect(px + 30, py, 1.4, ph);
    if (which === 'log') {
      paintText(ctx, 'Night watch, Station 7', px + 48, py + 44, 16, INK.paperInk, { family: 'Georgia, serif' });
      paintText(ctx, 'The relief boat is late again. I have left the', px + 48, py + 82, 13, 'rgba(43,36,24,0.9)');
      paintText(ctx, "pencil on the chart and tonight's order in the safe.", px + 48, py + 106, 13, 'rgba(43,36,24,0.9)');
      paintText(ctx, 'Three soundings are ringed. Read them as the tide', px + 48, py + 130, 13, 'rgba(43,36,24,0.9)');
      paintText(ctx, 'runs, then set the dial.', px + 48, py + 154, 13, 'rgba(43,36,24,0.9)');
      paintText(ctx, '— E. M., keeper', px + pw - 150, py + ph - 34, 12.5, 'rgba(60,48,30,0.9)', {
        family: 'Georgia, serif',
      });
    } else {
      paintText(ctx, 'STANDING ORDER 47', px + 48, py + 54, 19, INK.paperInk, {
        family: 'Georgia, serif',
        tracking: 1.4,
      });
      ctx.strokeStyle = 'rgba(43,36,24,0.5)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(px + 48, py + 68);
      ctx.lineTo(px + pw - 48, py + 68);
      ctx.stroke();
      paintText(ctx, 'The door of this station is not to be opened', px + 48, py + 108, 14, 'rgba(43,36,24,0.95)');
      paintText(ctx, 'on guesswork. To the relief operator on the night', px + 48, py + 132, 14, 'rgba(43,36,24,0.95)');
      paintText(ctx, 'watch, the code is kept in the room itself:', px + 48, py + 156, 14, 'rgba(43,36,24,0.95)');
      paintText(ctx, 'the watch hour, the lamp’s number, high water.', px + 48, py + 192, 16, '#3c2e18', {
        family: 'Georgia, serif',
        weight: 700,
      });
      paintText(ctx, 'Read in that order. Four digits. No more.', px + 48, py + 238, 13, 'rgba(43,36,24,0.9)');
      paintText(ctx, '— Station Office, 1938', px + 48, py + 280, 12, 'rgba(60,48,30,0.85)', {
        family: 'Georgia, serif',
      });
      // Wax seal.
      ctx.fillStyle = INK.redSeal;
      ctx.beginPath();
      ctx.arc(px + pw - 92, py + 276, 26, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(70,20,14,0.7)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(px + pw - 92, py + 276, 19, 0, Math.PI * 2);
      ctx.stroke();
      paintText(ctx, 'S7', px + pw - 92, py + 282, 13, 'rgba(250,226,196,0.8)', {
        align: 'center',
        family: 'Georgia, serif',
        weight: 700,
      });
    }
  }
  // Footer line.
  paintText(ctx, 'ESC or click outside to step back', p.x + p.w / 2, p.y + p.h - 18, 9.5, 'rgba(190,180,150,0.4)', {
    align: 'center',
    family: 'Courier New, monospace',
  });
  ctx.restore();
}

/** The chart at reading size, rings and high-water line legible. */
function drawBigChart(ctx, p) {
  const x = p.x + 34;
  const y = p.y + 96;
  const w = p.w - 68;
  const h = p.h - 150;
  ctx.save();
  ctx.fillStyle = INK.paper;
  roundRect(ctx, x, y, w, h, 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(43,36,24,0.5)';
  ctx.lineWidth = 1.4;
  ctx.strokeRect(x + 12, y + 12, w - 24, h - 24);
  paintText(ctx, 'TIDE CHART — SIGNAL STATION 7', x + 26, y + 42, 16, INK.paperInk, {
    family: 'Georgia, serif',
    tracking: 1,
  });
  paintText(ctx, 'SOUNDINGS IN FATHOMS · PENCIL RINGS ARE THE KEEPER’S', x + 26, y + 60, 8.6, 'rgba(43,36,24,0.66)', {
    family: 'Courier New, monospace',
  });
  // Water.
  const landY = y + 170;
  ctx.fillStyle = 'rgba(96,126,132,0.16)';
  ctx.fillRect(x + 26, landY, w - 52, h - 260);
  ctx.strokeStyle = 'rgba(43,60,70,0.45)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 14; i++) {
    ctx.beginPath();
    ctx.moveTo(x + 30, landY + 18 + i * 18);
    ctx.lineTo(x + w - 30, landY + 18 + i * 18);
    ctx.stroke();
  }
  // Coast.
  ctx.strokeStyle = 'rgba(43,36,24,0.85)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x + 26, landY);
  ctx.bezierCurveTo(x + w * 0.3, landY - 34, x + w * 0.55, landY + 26, x + w - 26, landY - 12);
  ctx.stroke();
  ctx.fillStyle = 'rgba(130,112,74,0.28)';
  ctx.beginPath();
  ctx.moveTo(x + 26, landY);
  ctx.bezierCurveTo(x + w * 0.3, landY - 34, x + w * 0.55, landY + 26, x + w - 26, landY - 12);
  ctx.lineTo(x + w - 26, y + 74);
  ctx.lineTo(x + 26, y + 74);
  ctx.closePath();
  ctx.fill();
  // High water.
  const hwY = y + 118;
  ctx.strokeStyle = 'rgba(150,52,40,0.7)';
  ctx.lineWidth = 2;
  ctx.setLineDash([9, 6]);
  ctx.beginPath();
  ctx.moveTo(x + 26, hwY);
  ctx.lineTo(x + w - 26, hwY);
  ctx.stroke();
  ctx.setLineDash([]);
  paintText(ctx, 'HIGH WATER 14:00', x + 30, hwY - 8, 11, 'rgba(140,48,36,0.95)', {
    family: 'Courier New, monospace',
    weight: 700,
  });
  // Soundings, three ringed, with the pencil's small order ticks.
  const marks = [
    { n: '4', px: x + 84, py: landY + 52, ring: false },
    { n: '6', px: x + 168, py: landY + 34, ring: true, order: 1 },
    { n: '2', px: x + 268, py: landY + 62, ring: true, order: 2 },
    { n: '9', px: x + 372, py: landY + 40, ring: true, order: 3 },
    { n: '3', px: x + 452, py: landY + 76, ring: false },
    { n: '5', px: x + 512, py: landY + 44, ring: false },
  ];
  for (const m of marks) {
    paintText(ctx, m.n, m.px, m.py, 22, 'rgba(34,42,50,0.9)', {
      family: 'Courier New, monospace',
      weight: 700,
    });
    if (m.ring) {
      ctx.strokeStyle = 'rgba(150,96,52,0.9)';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.ellipse(m.px + 6, m.py - 7, 24, 19, -0.22, 0, Math.PI * 2);
      ctx.stroke();
      for (let k = 0; k < m.order; k++) {
        ctx.beginPath();
        ctx.moveTo(m.px + 26 + k * 5, m.py - 34);
        ctx.lineTo(m.px + 26 + k * 5, m.py - 22);
        ctx.stroke();
      }
    }
  }
  // Tide curve and hour labels along the bottom.
  const cy0 = y + h - 70;
  ctx.strokeStyle = 'rgba(43,60,70,0.6)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  for (let i = 0; i <= 80; i++) {
    const cxp = x + 30 + (i / 80) * (w - 60);
    const cyp = cy0 - Math.sin((i / 80) * Math.PI * 2 + 0.6) * 18;
    if (i === 0) ctx.moveTo(cxp, cyp);
    else ctx.lineTo(cxp, cyp);
  }
  ctx.stroke();
  paintText(ctx, '00      06      12      18      24', x + 34, y + h - 26, 10, 'rgba(43,36,24,0.6)', {
    family: 'Courier New, monospace',
  });
  paintText(ctx, 'Read down the tide line: 6 · 2 · 9', x + w / 2, y + h - 6, 11, 'rgba(43,36,24,0.5)', {
    align: 'center',
    family: 'Georgia, serif',
  });
  ctx.restore();
}

/** The safe's dial at work size: ten numbers, a pointer, and three slots to fill. */
export function drawDial(ctx, state) {
  const p = PANELS.dial;
  frame(ctx, p, 'The wall safe', 'STEEL · THREE-NUMBER DIAL');
  ctx.save();
  const cx = p.x + 226;
  const cy = p.y + 300;
  const r = 148;
  // Dial face.
  const face = ctx.createRadialGradient(cx - 30, cy - 40, 10, cx, cy, r);
  face.addColorStop(0, '#2a3433');
  face.addColorStop(1, '#0e1514');
  ctx.fillStyle = face;
  ctx.beginPath();
  ctx.arc(cx, cy, r + 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(198,162,94,0.55)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, cy, r + 14, 0, Math.PI * 2);
  ctx.stroke();
  // Numbers around the rim: each is a click target.
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
    const nx = cx + Math.cos(a) * (r - 22);
    const ny = cy + Math.sin(a) * (r - 22);
    const chosen = state.dialInput.includes(i);
    ctx.fillStyle = chosen ? 'rgba(198,162,94,0.22)' : 'rgba(230,224,200,0.05)';
    ctx.beginPath();
    ctx.arc(nx, ny, 21, 0, Math.PI * 2);
    ctx.fill();
    paintText(ctx, String(i), nx, ny + 8, 22, chosen ? '#f4e3b4' : 'rgba(232,224,200,0.82)', {
      align: 'center',
      family: 'Courier New, monospace',
      weight: 700,
    });
  }
  // Pointer and spindle.
  const brass = ctx.createRadialGradient(cx - 14, cy - 18, 4, cx, cy, r * 0.62);
  brass.addColorStop(0, '#f2dda0');
  brass.addColorStop(0.5, '#b8933f');
  brass.addColorStop(1, '#6a5220');
  ctx.fillStyle = brass;
  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(30,24,10,0.6)';
  ctx.lineWidth = 1.4;
  ctx.stroke();
  // Pointer rests on the last number turned, so the dial reads as worked, not idle.
  const last = state.dialInput.length ? state.dialInput[state.dialInput.length - 1] : 0;
  const pAng = (last / 10) * Math.PI * 2 - Math.PI / 2;
  ctx.strokeStyle = 'rgba(40,30,12,0.75)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(cx - Math.cos(pAng) * 8, cy - Math.sin(pAng) * 8);
  ctx.lineTo(cx + Math.cos(pAng) * (r * 0.5), cy + Math.sin(pAng) * (r * 0.5));
  ctx.stroke();
  ctx.fillStyle = '#241d10';
  ctx.beginPath();
  ctx.arc(cx, cy, 12, 0, Math.PI * 2);
  ctx.fill();
  // Right-hand column: the three recorded turns and what they mean.
  const sx = p.x + 412;
  paintText(ctx, 'TURNS RECORDED', sx, p.y + 122, 10, 'rgba(198,162,94,0.75)', {
    family: 'Georgia, serif',
    tracking: 1.6,
  });
  for (let i = 0; i < SAFE_CODE.length; i++) {
    const bx = sx + i * 62;
    ctx.strokeStyle = 'rgba(198,162,94,0.5)';
    ctx.lineWidth = 1.4;
    roundRect(ctx, bx, p.y + 138, 48, 58, 4);
    ctx.stroke();
    if (state.dialInput[i] !== undefined) {
      paintText(ctx, String(state.dialInput[i]), bx + 24, p.y + 178, 26, INK.bone, {
        align: 'center',
        family: 'Courier New, monospace',
        weight: 700,
      });
    }
  }
  paintText(ctx, 'Click a number to turn the dial.', sx, p.y + 236, 12, 'rgba(220,212,188,0.85)');
  paintText(ctx, 'Three numbers, in the order the tide runs.', sx, p.y + 258, 12, 'rgba(220,212,188,0.85)');
  paintText(ctx, 'The chart keeps the Keeper’s rings.', sx, p.y + 280, 12, 'rgba(180,170,146,0.7)', {
    family: 'Georgia, serif',
  });
  // Reset button.
  const rb = dialResetBox();
  ctx.strokeStyle = 'rgba(198,162,94,0.55)';
  roundRect(ctx, rb.x, rb.y, rb.w, rb.h, 4);
  ctx.stroke();
  paintText(ctx, 'Clear the dial', rb.x + rb.w / 2, rb.y + 24, 12, 'rgba(238,226,198,0.9)', {
    align: 'center',
    family: 'Georgia, serif',
  });
  // Wrong-turn flash.
  if (state.dialFlash > 0) {
    ctx.fillStyle = `rgba(160,60,46,${Math.min(0.25, state.dialFlash * 0.4)})`;
    roundRect(ctx, p.x + 4, p.y + 4, p.w - 8, p.h - 8, 8);
    ctx.fill();
  }
  paintText(ctx, 'ESC or click outside to step back', p.x + p.w / 2, p.y + p.h - 18, 9.5, 'rgba(190,180,150,0.4)', {
    align: 'center',
    family: 'Courier New, monospace',
  });
  ctx.restore();
}

export function dialNumberBoxes() {
  const p = PANELS.dial;
  const cx = p.x + 226;
  const cy = p.y + 300;
  const r = 126;
  const boxes = [];
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
    boxes.push({
      value: i,
      x: cx + Math.cos(a) * r - 24,
      y: cy + Math.sin(a) * r - 24,
      w: 48,
      h: 48,
    });
  }
  return boxes;
}

export function dialResetBox() {
  const p = PANELS.dial;
  return { x: p.x + 412, y: p.y + 296, w: 154, h: 36 };
}

/** The door keypad at typing size. */
export function drawKeypad(ctx, state) {
  const p = PANELS.keypad;
  frame(ctx, p, 'The door keypad', 'STEEL DOOR · FOUR DIGITS');
  ctx.save();
  // Display.
  const dx = p.x + 34;
  const dy = p.y + 100;
  const dw = p.w - 68;
  ctx.fillStyle = '#08120f';
  roundRect(ctx, dx, dy, dw, 76, 5);
  ctx.fill();
  ctx.strokeStyle = 'rgba(120,200,170,0.28)';
  ctx.lineWidth = 1.2;
  ctx.stroke();
  const typed = state.keypadInput;
  for (let i = 0; i < 4; i++) {
    const bx = dx + 26 + i * 62;
    paintText(ctx, typed[i] ? typed[i] : '–', bx + 22, dy + 54, 34, typed[i] ? '#b9f0cf' : 'rgba(120,190,170,0.28)', {
      align: 'center',
      family: 'Courier New, monospace',
      weight: 700,
      shadow: false,
    });
  }
  paintText(ctx, state.keypadRefusals > 0 ? 'REFUSED' : '', dx + dw - 22, dy + 26, 10, 'rgba(240,120,100,0.9)', {
    align: 'right',
    family: 'Courier New, monospace',
    weight: 700,
  });
  // Key grid: 1-9, clear, 0, enter.
  const keys = keypadKeys();
  for (const k of keys) {
    const pressed = k.label === 'ENTER' && typed.length === 4;
    ctx.fillStyle = pressed ? 'rgba(120,92,44,0.9)' : 'rgba(58,66,66,0.92)';
    roundRect(ctx, k.x, k.y, k.w, k.h, 5);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,245,215,0.07)';
    roundRect(ctx, k.x + 2, k.y + 2, k.w - 4, 12, 4);
    ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.5)';
    ctx.lineWidth = 1;
    roundRect(ctx, k.x + 0.5, k.y + 0.5, k.w - 1, k.h - 1, 5);
    ctx.stroke();
    paintText(ctx, k.label, k.x + k.w / 2, k.y + k.h / 2 + 8, k.label.length > 1 ? 15 : 22, 'rgba(240,234,214,0.9)', {
      align: 'center',
      family: k.label.length > 1 ? 'Georgia, serif' : 'Courier New, monospace',
      weight: k.label.length > 1 ? 400 : 700,
      shadow: false,
    });
  }
  paintText(ctx, TEXTS.keypadPrompt, p.x + p.w / 2, p.y + p.h - 64, 10.5, 'rgba(190,180,150,0.5)', {
    align: 'center',
    family: 'Georgia, serif',
  });
  paintText(ctx, 'ESC or click outside to step back', p.x + p.w / 2, p.y + p.h - 24, 9.5, 'rgba(190,180,150,0.4)', {
    align: 'center',
    family: 'Courier New, monospace',
  });
  ctx.restore();
}

export function keypadKeys() {
  const p = PANELS.keypad;
  const labels = [['1', '2', '3'], ['4', '5', '6'], ['7', '8', '9'], ['CLEAR', '0', 'ENTER']];
  const kw = 112;
  const kh = 58;
  const gapX = 16;
  const gapY = 12;
  const startX = p.x + (p.w - (kw * 3 + gapX * 2)) / 2;
  const startY = p.y + 200;
  const keys = [];
  labels.forEach((row, r) => {
    row.forEach((label, c) => {
      keys.push({
        label,
        x: startX + c * (kw + gapX),
        y: startY + r * (kh + gapY),
        w: kw,
        h: kh,
      });
    });
  });
  return keys;
}

/** The win card: the station relieved, the room behind it, and the tally. */
export function drawWin(ctx, state) {
  const p = PANELS.win;
  ctx.save();
  ctx.fillStyle = 'rgba(5,10,11,0.78)';
  ctx.fillRect(0, 0, 1280, 720);
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.75)';
  ctx.shadowBlur = 46;
  ctx.fillStyle = '#141d1e';
  roundRect(ctx, p.x, p.y, p.w, p.h, 8);
  ctx.fill();
  ctx.restore();
  const g = ctx.createLinearGradient(p.x, p.y, p.x + p.w, p.y + p.h);
  g.addColorStop(0, 'rgba(255,214,150,0.10)');
  g.addColorStop(1, 'rgba(80,120,130,0.05)');
  ctx.fillStyle = g;
  roundRect(ctx, p.x, p.y, p.w, p.h, 8);
  ctx.fill();
  ctx.strokeStyle = 'rgba(198,162,94,0.5)';
  ctx.lineWidth = 1.2;
  roundRect(ctx, p.x + 0.5, p.y + 0.5, p.w - 1, p.h - 1, 8);
  ctx.stroke();
  lightPool(ctx, p.x + p.w / 2, p.y + 96, 320, 'rgba(255,200,120,0.12)', 'rgba(255,200,120,0)');
  paintText(ctx, 'SIGNAL RELIEVED', p.x + p.w / 2, p.y + 112, 34, '#f2e4c2', {
    align: 'center',
    family: 'Georgia, serif',
    tracking: 3,
  });
  paintText(ctx, 'The door gives onto cold air, a grey sea, and a boat that came after all.', p.x + p.w / 2, p.y + 152, 13.5, 'rgba(220,212,190,0.86)', {
    align: 'center',
    family: 'Georgia, serif',
  });
  const mins = Math.max(1, Math.round(state.clockT / 60));
  const lines = [
    ['Locks opened', '3 of 3'],
    ['Clues read', `${state.cluesRead ?? 0}`],
    ['Clicks', `${state.clicks}`],
    ['Time on watch', `${mins} min`],
  ];
  lines.forEach(([k, v], i) => {
    const y = p.y + 208 + i * 34;
    paintText(ctx, k, p.x + 108, y, 13, 'rgba(196,186,160,0.8)', { family: 'Georgia, serif' });
    paintText(ctx, v, p.x + p.w - 108, y, 14, '#f0e2c0', {
      align: 'right',
      family: 'Courier New, monospace',
      weight: 700,
    });
    ctx.strokeStyle = 'rgba(198,162,94,0.14)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(p.x + 108, y + 10);
    ctx.lineTo(p.x + p.w - 108, y + 10);
    ctx.stroke();
  });
  paintText(ctx, 'Click to stand in the doorway', p.x + p.w / 2, p.y + p.h - 22, 10, 'rgba(190,180,150,0.45)', {
    align: 'center',
    family: 'Courier New, monospace',
  });
  ctx.restore();
}

export { closeBox };
