// shots.js — the fixed moments the screenshots are taken from. Each returns a state in a named
// situation so a fresh reload of `?shot=…` lands on the same picture without any play time.

import { ITEM_NAMES, CLOCK_TIME } from './puzzles.js';
import { TEXTS } from './puzzles.js';

function base(t) {
  return {
    clockT: t,
    startedAt: 0,
    lastProgressAt: t,
    clicks: 9,
    inventory: [],
    keyTaken: false,
    padlockOpen: false,
    safeOpen: false,
    doorOpen: false,
    won: false,
    overlay: null,
    keypadInput: '',
    keypadRefusals: 0,
    dialInput: [],
    dialFlash: 0,
    message: '',
    messageUntil: 0,
    hintLevel: 0,
    wrongTries: 0,
    hover: null,
    hoverPos: null,
    cluesRead: 0,
  };
}

/** The cover picture: the whole room, two things found, three locks still to beat. */
export function presetFor(shot) {
  const t = 6.2;
  const s = base(t);
  switch (shot) {
    case 'cover': {
      s.keyTaken = true;
      s.inventory = [ITEM_NAMES.key, ITEM_NAMES.logPage];
      s.cluesRead = 2;
      s.message = 'The relief boat is late. The door has locked behind you.';
      s.messageUntil = t + 8000;
      return s;
    }
    case 'drawer': {
      s.keyTaken = true;
      s.padlockOpen = true;
      s.inventory = [ITEM_NAMES.key];
      s.overlay = { kind: 'drawer' };
      s.message = TEXTS.padlockOpen;
      s.messageUntil = t + 8000;
      s.cluesRead = 2;
      return s;
    }
    case 'safe': {
      s.keyTaken = true;
      s.padlockOpen = true;
      s.inventory = [ITEM_NAMES.key, ITEM_NAMES.logPage];
      s.dialInput = [6, 2, 9];
      s.overlay = { kind: 'dial' };
      s.cluesRead = 3;
      return s;
    }
    case 'keypad': {
      s.keyTaken = true;
      s.padlockOpen = true;
      s.safeOpen = true;
      s.inventory = [ITEM_NAMES.key, ITEM_NAMES.logPage, ITEM_NAMES.order];
      s.overlay = { kind: 'keypad' };
      s.keypadInput = '9314';
      s.cluesRead = 4;
      return s;
    }
    case 'win': {
      s.keyTaken = true;
      s.padlockOpen = true;
      s.safeOpen = true;
      s.doorOpen = true;
      s.won = true;
      s.inventory = [ITEM_NAMES.key, ITEM_NAMES.logPage, ITEM_NAMES.order];
      s.overlay = { kind: 'win' };
      s.clockT = 96;
      s.clicks = 23;
      s.cluesRead = 4;
      return s;
    }
    case 'hour': {
      // A tiny easter egg used by the readme: the clock at 9:10 and the plate together.
      s.cluesRead = 1;
      return s;
    }
    default:
      return s;
  }
}

export const SHOT_NAMES = ['cover', 'drawer', 'safe', 'keypad'];
export { CLOCK_TIME };
