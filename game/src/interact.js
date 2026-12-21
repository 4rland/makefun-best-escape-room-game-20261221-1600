// interact.js — hit testing and click routing. The room's hotspots live here by name, the
// overlays' buttons are asked for their geometry, and every click ends in one of three places:
// a lock state change, an overlay, or a line the room says back.

import { LAYOUT } from './scene.js';
import { TEXTS, ITEM_NAMES, dialMatches, keypadMatches, hintFor } from './puzzles.js';
import { hasItem, giveItem, say, noteProgress } from './state.js';
import { panelOf, closeBox, drawerButton, keypadKeys, dialNumberBoxes, dialResetBox } from './overlays.js';
import { hudRects } from './hud.js';
import * as sfx from './sound.js';

export function rectFor(id) {
  const L = LAYOUT;
  switch (id) {
    case 'window':
      return L.window;
    case 'chart':
      return L.chart;
    case 'clock':
      return { x: L.clock.cx - L.clock.r, y: L.clock.cy - L.clock.r, w: L.clock.r * 2, h: L.clock.r * 2 };
    case 'lamp':
      return { x: L.lamp.cx - 46, y: L.lamp.shadeY - 6, w: 92, h: 104 };
    case 'plate':
      return { x: L.lamp.plateX, y: L.lamp.plateY, w: 90, h: 26 };
    case 'hooks':
      return L.hooks;
    case 'key':
      return L.key;
    case 'desk':
      return { x: L.desk.x + 10, y: L.desk.y - 20, w: L.desk.w - 20, h: L.desk.h };
    case 'padlock':
      return { x: L.padlock.x - 6, y: L.padlock.y - 4, w: L.padlock.w + 12, h: L.padlock.h + 10 };
    case 'drawer':
      return { x: 430, y: 442, w: 180, h: 70 };
    case 'radio':
      return L.radio;
    case 'logbook':
      return { x: L.logbook.x, y: L.logbook.y - 4, w: L.logbook.w, h: L.logbook.h + 8 };
    case 'safe':
      return L.safe;
    case 'keypad':
      return { x: L.keypad.x - 10, y: L.keypad.y - 12, w: L.keypad.w + 20, h: L.keypad.h + 18 };
    case 'door':
      return { x: L.door.x + 40, y: L.door.y + 120, w: L.door.w - 60, h: L.door.h - 140 };
    case 'hint':
      return hudRects().hint;
    default:
      return null;
  }
}

/** Room hotspots in paint order; later entries win when two overlap. */
export const HOTSPOTS = [
  { id: 'window', label: 'The night' },
  { id: 'chart', label: 'Tide chart' },
  { id: 'clock', label: 'Stopped clock' },
  { id: 'plate', label: 'Lamp plate' },
  { id: 'lamp', label: 'Oil lamp' },
  { id: 'hooks', label: 'Key hooks' },
  { id: 'key', label: 'Brass key' },
  { id: 'radio', label: 'Radio set' },
  { id: 'logbook', label: 'Logbook' },
  { id: 'padlock', label: 'Padlock' },
  { id: 'drawer', label: 'Drawer' },
  { id: 'safe', label: 'Wall safe' },
  { id: 'door', label: 'Steel door' },
  { id: 'keypad', label: 'Door keypad' },
  { id: 'hint', label: 'Hint' },
];

export function hitRoom(x, y, state) {
  for (let i = HOTSPOTS.length - 1; i >= 0; i--) {
    const h = HOTSPOTS[i];
    if (h.id === 'key' && state.keyTaken) continue;
    const r = rectFor(h.id);
    if (r && x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return h;
  }
  return null;
}

function inRect(r, x, y) {
  return r && x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}

/** Close whatever is open. */
export function closeOverlay(state) {
  state.overlay = null;
}

/** One click, wherever it lands. Returns nothing; state is the output. */
export function click(state, x, y, now) {
  state.clicks += 1;
  sfx.resumeAudio();
  if (state.overlay) {
    routeOverlayClick(state, x, y, now);
    return;
  }
  const hit = hitRoom(x, y, state);
  if (!hit) return;
  sfx.click();
  switch (hit.id) {
    case 'key':
      state.keyTaken = true;
      giveItem(state, ITEM_NAMES.key);
      state.cluesRead = (state.cluesRead ?? 0) + 1;
      say(state, TEXTS.keyTaken, now);
      sfx.itemGet();
      noteProgress(state, now);
      break;
    case 'hooks':
      say(state, state.keyTaken ? TEXTS.hooksEmpty : 'Three hooks: two keys, and a brass one that catches the lamp.', now);
      break;
    case 'padlock':
    case 'drawer':
      if (!state.padlockOpen) {
        if (hasItem(state, ITEM_NAMES.key)) {
          state.padlockOpen = true;
          say(state, TEXTS.padlockOpen, now);
          sfx.latchOpen();
          noteProgress(state, now);
          state.overlay = { kind: 'drawer' };
        } else {
          say(state, TEXTS.padlockLocked, now);
          sfx.lockClack();
        }
      } else {
        state.overlay = { kind: 'drawer' };
      }
      break;
    case 'safe':
      if (state.safeOpen) {
        if (hasItem(state, ITEM_NAMES.order)) state.overlay = { kind: 'paper', which: 'order' };
        else say(state, 'The safe is empty. Only the smell of old paper.', now);
      } else {
        state.overlay = { kind: 'dial' };
        state.dialInput = [];
      }
      break;
    case 'keypad':
      if (state.doorOpen) say(state, 'The keypad is dark. The door is already open.', now);
      else {
        state.overlay = { kind: 'keypad' };
        state.keypadInput = '';
      }
      break;
    case 'door':
      if (state.doorOpen) {
        state.overlay = { kind: 'win' };
      } else {
        say(state, TEXTS.doorLocked, now);
        sfx.lockClack();
      }
      break;
    case 'chart':
      state.cluesRead = (state.cluesRead ?? 0) + 1;
      state.overlay = { kind: 'paper', which: 'chart' };
      noteProgress(state, now);
      break;
    case 'clock':
      state.cluesRead = (state.cluesRead ?? 0) + 1;
      say(state, TEXTS.clockRead, now);
      noteProgress(state, now);
      break;
    case 'plate':
      state.cluesRead = (state.cluesRead ?? 0) + 1;
      say(state, TEXTS.lampRead, now);
      noteProgress(state, now);
      break;
    case 'lamp':
      say(state, 'The lamp swings a little, though there is no wind in here.', now);
      break;
    case 'radio':
      say(state, TEXTS.radioRead, now);
      break;
    case 'logbook':
      state.cluesRead = (state.cluesRead ?? 0) + 1;
      state.overlay = { kind: 'paper', which: 'log' };
      break;
    case 'window':
      say(state, 'Rain, and the lighthouse going round. No boat yet.', now);
      break;
    case 'hint':
      if (state.hintLevel > 0) {
        state.hintLevel = Math.min(3, state.hintLevel + 1);
        say(state, hintFor(state.hintLevel - 1), now);
      } else {
        say(state, 'The room has not gone quiet yet. Keep looking.', now);
      }
      break;
    default:
      break;
  }
}

function routeOverlayClick(state, x, y, now) {
  const kind = state.overlay.kind;
  const p = panelOf(kind);
  if (inRect(closeBox(p), x, y)) {
    closeOverlay(state);
    sfx.click();
    return;
  }
  if (kind === 'drawer') {
    if (inRect(drawerButton(), x, y)) {
      if (!hasItem(state, ITEM_NAMES.logPage)) giveItem(state, ITEM_NAMES.logPage);
      say(state, TEXTS.drawerPage, now);
      sfx.itemGet();
    } else if (!inRect(p, x, y)) {
      closeOverlay(state);
    }
    return;
  }
  if (kind === 'dial') {
    for (const b of dialNumberBoxes()) {
      if (inRect(b, x, y)) {
        if (state.dialInput.length >= 3) return;
        state.dialInput.push(b.value);
        sfx.dialRatchet();
        if (state.dialInput.length === 3) resolveDial(state, now);
        return;
      }
    }
    if (inRect(dialResetBox(), x, y)) {
      state.dialInput = [];
      sfx.click();
      return;
    }
    if (!inRect(p, x, y)) closeOverlay(state);
    return;
  }
  if (kind === 'keypad') {
    for (const k of keypadKeys()) {
      if (!inRect(k, x, y)) continue;
      sfx.click();
      if (k.label === 'CLEAR') {
        state.keypadInput = '';
      } else if (k.label === 'ENTER') {
        resolveKeypad(state, now);
      } else if (state.keypadInput.length < 4) {
        state.keypadInput += k.label;
        if (state.keypadInput.length === 4) resolveKeypad(state, now);
      }
      return;
    }
    if (!inRect(p, x, y)) closeOverlay(state);
    return;
  }
  if (kind === 'win') {
    closeOverlay(state);
    return;
  }
  // Paper: any click inside turns the page over; outside steps back.
  if (!inRect(p, x, y)) closeOverlay(state);
}

/** The dial's three turns land: open or reject. */
function resolveDial(state, now) {
  if (dialMatches(state.dialInput)) {
    state.safeOpen = true;
    state.dialFlash = 0;
    giveItem(state, ITEM_NAMES.order);
    state.cluesRead = (state.cluesRead ?? 0) + 1;
    state.overlay = { kind: 'paper', which: 'order' };
    sfx.latchOpen();
    say(state, TEXTS.safeOpen, now);
    noteProgress(state, now);
  } else {
    state.dialFlash = 1;
    state.wrongTries += 1;
    sfx.refused();
    say(state, TEXTS.safeWrong, now);
    state.dialInput = [];
  }
}

/** The typed code lands: the door opens or refuses. */
function resolveKeypad(state, now) {
  if (state.keypadInput.length < 4) return;
  if (keypadMatches(state.keypadInput)) {
    state.doorOpen = true;
    state.won = true;
    state.overlay = { kind: 'win' };
    sfx.unlocked();
    say(state, TEXTS.doorOpen, now);
    noteProgress(state, now);
  } else {
    state.keypadRefusals += 1;
    state.wrongTries += 1;
    state.keypadInput = '';
    sfx.refused();
    say(state, TEXTS.doorWrong, now);
  }
}

/** Keyboard: digits type into whichever lock is open, Esc steps back, arrows dial. */
export function key(state, e, now) {
  if (e.key === 'Escape') {
    closeOverlay(state);
    return;
  }
  const overlay = state.overlay;
  if (overlay && overlay.kind === 'keypad') {
    if (/^[0-9]$/.test(e.key) && state.keypadInput.length < 4) {
      state.keypadInput += e.key;
      sfx.dialRatchet();
      if (state.keypadInput.length === 4) resolveKeypad(state, now);
    } else if (e.key === 'Backspace') {
      state.keypadInput = state.keypadInput.slice(0, -1);
    } else if (e.key === 'Enter') {
      resolveKeypad(state, now);
    }
    return;
  }
  if (overlay && overlay.kind === 'dial') {
    if (/^[0-9]$/.test(e.key) && state.dialInput.length < 3) {
      state.dialInput.push(Number(e.key));
      sfx.dialRatchet();
      if (state.dialInput.length === 3) resolveDial(state, now);
    } else if (e.key === 'Backspace' || e.key === 'ArrowLeft') {
      state.dialInput.pop();
    }
    return;
  }
  if (e.key === 'h' || e.key === 'H') {
    if (state.hintLevel > 0) {
      state.hintLevel = Math.min(3, state.hintLevel + 1);
      say(state, hintFor(state.hintLevel - 1), now);
    }
  }
}

export function hover(state, x, y) {
  if (state.overlay) {
    const p = panelOf(state.overlay.kind);
    return inRect(p, x, y) ? 'panel' : null;
  }
  const hit = hitRoom(x, y, state);
  return hit ? hit.id : null;
}

export function hoverLabel(id) {
  const h = HOTSPOTS.find((s) => s.id === id);
  return h ? h.label : null;
}
