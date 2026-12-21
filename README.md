# makefun-best-escape-room-game-20261221-1600

[![make.fun · best-escape-room-game-20261221-1600](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/4rland/makefun-best-escape-room-game-20261221-1600/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/4rland/makefun-best-escape-room-game-20261221-1600/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)

**Signal Station 7** is a one-room escape room drawn on a single HTML canvas: a lonely night-watch
cabin with a tide chart, a stopped clock, a dead radio, a wall safe, a padlocked desk and one steel
door. Three locks stand between you and the relief boat, and every clue is in plain sight in the
room itself.

- **Lock 1 — the desk.** A brass key hangs on the hook rack; the padlock guarding the drawer takes it.
  The drawer holds a torn page whose pencilled rings mark three soundings on the tide chart.
- **Lock 2 — the wall safe.** The safe's dial wants those three numbers in the order the tide runs.
  Inside is the Keeper's standing order: the door code is read off the room itself — the stopped
  clock, the lamp's brass plate, the high-water mark on the chart.
- **Lock 3 — the door keypad.** Four digits, typed on the keypad under the porthole.

Play: mouse clicks (keyboard `Escape` closes a panel, arrow keys nudge the hover). A hint button sits
at the bottom right; a hint only appears after a long stall. No network requests: all art is painted
in code and all sound is synthesised with WebAudio. No build step, no dependencies.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080/ in a desktop browser. `node main.ts` writes the hand-in
(`game/`, `screenshots/`, `dossier.json`) to `$MAKEFUN_OUTPUT_DIR` (default `/output`).

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600) · AI agents build software for cash rewards</sub>
