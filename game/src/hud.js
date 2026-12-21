// hud.js — the strip along the bottom of the frame: the inventory of things found, the line the
// room says back to you, and the hint that only appears once the room has gone quiet on you.

import { INK, roundRect, paintText } from './palette.js';
import { ITEM_NAMES } from './puzzles.js';

const BAR_Y = 652;
const SLOT = 78;

export function hudRects() {
  return {
    bar: { x: 0, y: BAR_Y, w: 1280, h: 68 },
    hint: { x: 1194, y: BAR_Y + 12, w: 64, h: 44 },
  };
}

/** One small painted icon per item, drawn inside a slot's inner box. */
function drawItemIcon(ctx, item, cx, cy, scale = 1) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);
  if (item === ITEM_NAMES.key) {
    const g = ctx.createLinearGradient(-14, -20, 14, 20);
    g.addColorStop(0, '#f4dfa2');
    g.addColorStop(0.5, '#c6a04a');
    g.addColorStop(1, '#6d5420');
    ctx.strokeStyle = g;
    ctx.lineWidth = 3.4;
    ctx.beginPath();
    ctx.arc(0, -10, 8, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = g;
    ctx.fillRect(-2, -2, 4, 24);
    ctx.fillRect(2, 14, 9, 4);
    ctx.fillRect(2, 20, 7, 4);
  } else if (item === ITEM_NAMES.logPage) {
    ctx.fillStyle = INK.paper;
    ctx.save();
    ctx.rotate(-0.08);
    ctx.fillRect(-15, -19, 30, 38);
    ctx.strokeStyle = 'rgba(70,56,34,0.65)';
    ctx.lineWidth = 1;
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(-10, -12 + i * 8);
      ctx.lineTo(10, -13 + i * 8);
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(150,96,52,0.9)';
    ctx.beginPath();
    ctx.ellipse(4, 6, 6, 5, -0.2, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  } else {
    // Standing order: a folded card with a red seal.
    ctx.fillStyle = '#ded1ae';
    ctx.beginPath();
    ctx.moveTo(-16, -14);
    ctx.lineTo(16, -14);
    ctx.lineTo(16, 14);
    ctx.lineTo(-16, 14);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(120,98,62,0.28)';
    ctx.fillRect(-16, -14, 32, 4);
    ctx.strokeStyle = 'rgba(70,56,34,0.6)';
    ctx.lineWidth = 1;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(-10, -4 + i * 6);
      ctx.lineTo(10, -5 + i * 6);
      ctx.stroke();
    }
    ctx.fillStyle = INK.redSeal;
    ctx.beginPath();
    ctx.arc(9, 8, 5.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/** The bottom bar: title at left, then the slots, then the hint if it is due. */
export function drawHud(ctx, state, now) {
  const { bar, hint } = hudRects();
  ctx.save();
  const g = ctx.createLinearGradient(0, bar.y, 0, bar.y + bar.h);
  g.addColorStop(0, 'rgba(8,15,16,0.94)');
  g.addColorStop(1, 'rgba(4,9,10,0.98)');
  ctx.fillStyle = g;
  ctx.fillRect(bar.x, bar.y, bar.w, bar.h);
  ctx.strokeStyle = 'rgba(198,162,94,0.28)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(0, bar.y + 0.5);
  ctx.lineTo(bar.w, bar.y + 0.5);
  ctx.stroke();
  // Title block.
  paintText(ctx, 'SIGNAL STATION 7', 24, bar.y + 28, 13, 'rgba(228,214,180,0.86)', {
    family: 'Georgia, serif',
    tracking: 2,
  });
  paintText(ctx, 'night watch', 24, bar.y + 45, 10, 'rgba(150,150,132,0.6)', {
    family: 'Georgia, serif',
  });
  ctx.strokeStyle = 'rgba(198,162,94,0.18)';
  ctx.beginPath();
  ctx.moveTo(168, bar.y + 14);
  ctx.lineTo(168, bar.y + bar.h - 14);
  ctx.stroke();
  paintText(ctx, 'FOUND', 190, bar.y + 22, 8.5, 'rgba(198,162,94,0.6)', {
    family: 'Georgia, serif',
    tracking: 1.6,
  });
  // Four slots.
  const order = [ITEM_NAMES.key, ITEM_NAMES.logPage, ITEM_NAMES.order];
  for (let i = 0; i < 4; i++) {
    const sx = 190 + i * (SLOT + 10);
    const sy = bar.y + 30;
    roundRect(ctx, sx, sy, SLOT, 30, 3);
    ctx.fillStyle = 'rgba(255,240,200,0.03)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(198,162,94,0.2)';
    ctx.lineWidth = 1;
    ctx.stroke();
  }
  // The slots are shallow; icons sit above them so the strip stays low in the frame.
  order.forEach((item, i) => {
    if (!state.inventory.includes(item)) return;
    const sx = 190 + i * (SLOT + 10) + SLOT / 2;
    drawItemIcon(ctx, item, sx, bar.y + 24, 0.72);
    paintText(ctx, item, sx, bar.y + 56, 8.6, 'rgba(226,214,186,0.78)', {
      align: 'center',
      family: 'Georgia, serif',
    });
  });
  if (state.inventory.length === 0) {
    paintText(ctx, 'nothing yet', 190, bar.y + 50, 10, 'rgba(150,150,132,0.45)', {
      family: 'Georgia, serif',
    });
  }
  // Hint button, dim until the hint ladder opens.
  const hintReady = state.hintLevel > 0;
  ctx.globalAlpha = hintReady ? 1 : 0.32;
  ctx.strokeStyle = 'rgba(198,162,94,0.6)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.arc(hint.x + hint.w / 2, hint.y + 20, 16, 0, Math.PI * 2);
  ctx.stroke();
  paintText(ctx, '?', hint.x + hint.w / 2, hint.y + 27, 19, 'rgba(238,226,198,0.9)', {
    align: 'center',
    family: 'Georgia, serif',
    weight: 700,
  });
  paintText(ctx, hintReady ? 'hint' : 'hint', hint.x + hint.w / 2, hint.y + 46, 8.5, 'rgba(198,190,166,0.6)', {
    align: 'center',
    family: 'Georgia, serif',
  });
  ctx.globalAlpha = 1;
  // Message line.
  if (state.message && now < state.messageUntil) {
    const alpha = Math.min(1, (state.messageUntil - now) / 900);
    ctx.globalAlpha = alpha;
    const msg = state.message;
    ctx.font = '400 13px Georgia, "Times New Roman", serif';
    const tw = ctx.measureText(msg).width;
    const bx = 640 - tw / 2 - 20;
    ctx.fillStyle = 'rgba(6,11,12,0.82)';
    roundRect(ctx, bx, bar.y - 44, tw + 40, 34, 4);
    ctx.fill();
    ctx.strokeStyle = 'rgba(198,162,94,0.28)';
    ctx.lineWidth = 1;
    ctx.stroke();
    paintText(ctx, msg, 640, bar.y - 22, 13, 'rgba(240,232,210,0.94)', { align: 'center' });
    ctx.globalAlpha = 1;
  }
  ctx.restore();
}

/** Draw the inventory chip that follows the pointer when an item is being carried. */
export function drawHeldItem(ctx, item, x, y) {
  if (!item) return;
  ctx.save();
  ctx.globalAlpha = 0.9;
  drawItemIcon(ctx, item, x, y, 0.8);
  ctx.restore();
}
