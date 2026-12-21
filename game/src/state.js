// state.js — what the player has done so far: items found, locks open, the overlay on screen,
// the message line and the stall clock the hint ladder reads.

import { ITEM_NAMES } from './puzzles.js';

export function newState() {
  return {
    clockT: 0,
    startedAt: 0,
    lastProgressAt: 0,
    clicks: 0,
    inventory: [],
    keyTaken: false,
    padlockOpen: false,
    safeOpen: false,
    doorOpen: false,
    won: false,
    overlay: null, // { kind: 'keypad' | 'dial' | 'drawer' | 'paper', ... }
    keypadInput: '',
    keypadRefusals: 0,
    dialInput: [],
    dialFlash: 0,
    message: 'The relief boat is late. The door has locked behind you.',
    messageUntil: 0,
    hintLevel: 0,
    wrongTries: 0,
    hover: null,
  };
}

export function hasItem(state, name) {
  return state.inventory.includes(name);
}

export function giveItem(state, name) {
  if (!hasItem(state, name)) {
    state.inventory.push(name);
    return true;
  }
  return false;
}

export function say(state, text, now) {
  state.message = text;
  state.messageUntil = now + 5200;
}

export function noteProgress(state, now) {
  state.lastProgressAt = now;
  state.hintLevel = 0;
}

export const ITEMS = ITEM_NAMES;
