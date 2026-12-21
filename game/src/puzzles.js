// puzzles.js — the three locks and the texts that explain them: the safe's three circled
// soundings, the drawer's padlock key, and the four-digit door code that reads the room's own
// hour, lamp number and high water. Everything a lock checks lives here.

export const SAFE_CODE = [6, 2, 9];
export const KEYPAD_CODE = '9314';

/** The clock in the room is stopped at this time; its hour is the first digit of the door code. */
export const CLOCK_TIME = { hour: 9, minute: 10 };
export const LAMP_NUMBER = '3';
export const HIGH_WATER_HOUR = '14';

export const ITEM_NAMES = {
  key: 'Brass key',
  logPage: "Keeper's page",
  order: 'Standing order',
};

export const TEXTS = {
  intro: 'The relief boat is late. The door has locked behind you.',
  keyTaken: 'A small brass key, its tag reads SPARE.',
  hooksEmpty: 'Three hooks. Only dust on the one that held the key.',
  padlockLocked: 'A brass padlock on the drawer hasp. It wants a small key.',
  padlockOpen: 'The padlock drops open. The drawer slides with a sigh.',
  drawerPage: "The Keeper's page: circled soundings on the chart, read down the tide line.",
  safeClosed: 'A wall safe behind a steel door. Its dial waits for three numbers.',
  safeWrong: 'The dial slips back with a dull clack. Three numbers, in order.',
  safeOpen: 'The bolts draw back. A folded card sits in the safe.',
  orderRead:
    'STANDING ORDER 47 — Door code: the watch hour, the lamp’s number, high water.',
  chartRead: 'Tide chart, Station 7. Three soundings are ringed in pencil: 6, 2, 9.',
  clockRead: 'The wall clock is stopped. The hour hand rests on 9, the minute on 10.',
  lampRead: 'A brass plate under the lamp: LAMP No. 3.',
  radioRead: 'The set is dead. Static would at least mean power.',
  logbookRead: 'The logbook’s last line: “Pencil’s on the chart. The safe keeps tonight’s order.”',
  doorLocked: 'Steel, and cold. The keypad is the only way through.',
  doorWrong: 'REFUSED — four digits.',
  doorOpen: 'The lock gives. Cold air comes in off the water.',
  keypadPrompt: 'Enter the four-digit code',
  hintLadder: [
    'The Keeper kept his marks in pencil. Look at the tide chart.',
    'The safe takes the three circled soundings, in the order the tide runs.',
    'The door reads time, lamp and tide: 9, 3, 14 — four digits.',
  ],
};

/** Does the dial's three-number sequence open the safe? */
export function dialMatches(input) {
  return input.length === SAFE_CODE.length && input.every((v, i) => v === SAFE_CODE[i]);
}

/** Does the typed keypad string open the door? */
export function keypadMatches(input) {
  return input === KEYPAD_CODE;
}

/** The hint text the ladder shows at a level. */
export function hintFor(level) {
  const i = Math.max(0, Math.min(TEXTS.hintLadder.length - 1, level));
  return TEXTS.hintLadder[i];
}
