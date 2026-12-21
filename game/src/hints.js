// hints.js — the room only helps once it has gone quiet. A stall timer opens the first hint, and
// each further hint is another step down the same ladder; touching anything resets the clock.

import { TEXTS } from './puzzles.js';

export const STALL_SECONDS = 75;

/** Call once per frame. Returns true when a hint just became available. */
export function tickHints(state, now) {
  if (state.won) return false;
  if (state.hintLevel > 0) return false;
  const quietFor = now - state.lastProgressAt;
  if (quietFor > STALL_SECONDS || state.wrongTries >= 5) {
    state.hintLevel = 1;
    state.message = 'The lamp gutters. Try the ? at the corner.';
    state.messageUntil = now + 6000;
    return true;
  }
  return false;
}

export function hintText(level) {
  const i = Math.max(0, Math.min(TEXTS.hintLadder.length, level - 1));
  return TEXTS.hintLadder[i];
}
