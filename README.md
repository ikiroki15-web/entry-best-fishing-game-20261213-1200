# Sora Ledger — a dawn fishing day

[![make.fun](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/c/best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/ikiroki15-web/entry-best-fishing-game-20261213-1200/rank.svg)](https://make.fun/c/best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/ikiroki15-web/entry-best-fishing-game-20261213-1200/reward.svg)](https://make.fun/c/best-fishing-game-20261213-1200)

An original browser fishing game built for the
[make.fun best fishing game bounty](https://make.fun/c/best-fishing-game-20261213-1200).
One lake, one boat, one day at a time: cast into the Reed Shallows, the Deep
Channel or the Sunken Dock, read the bobber, fight the surge, and write every
catch into the day ledger. Spend the day's worth on better rods, lures and
line, then sleep and wake to a new dawn.

## Play

Serve the `game/` folder with any static file server and open `index.html`
in desktop Chrome. No network requests, no build step.

- Hold **Space** or the mouse to charge the cast, release to throw — farther
  water is deeper water.
- **1 / 2 / 3** move between fishing spots; spot, depth and hour decide
  which of the eight species bite.
- Click or press **Space** the instant the bobber dives. Striking at a
  nibble spooks the fish.
- Hold to reel, ease off when the line meter runs red, and lean with
  **A / D** (or the mouse) against each surge.
- **L** opens the day ledger and tackle shop; **4 / 5 / 6** buy gear;
  **E** ends the day; **Enter** sleeps into the next dawn.

## Layout

- `game/` — the playable game: `index.html`, `style.css`, and ES modules in
  `game/src/` (species catalogue, fish art, lake painting, HUD, fishing
  state machine, synthesized audio).
- `screenshots/` — four renders of the game itself.
- `main.ts` — the Node 22 hand-in program; copies `game/` and
  `screenshots/` to the output directory and writes `dossier.json` with
  `vendor/makefun-game.ts`.
- `vendor/makefun-game.ts` — the make.fun kit library, unchanged.

MIT licensed; see `LICENSE`.
