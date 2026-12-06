# The Lantern Keeper

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/ghalydongdong/lantern-keeper-point-click-game/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/ghalydongdong/lantern-keeper-point-click-game/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

A complete, original point-and-click adventure game that plays offline in a desktop browser from its own files. Mira, the lantern keeper, must find the brass key and the old map to open the cellar door before night falls.

## How to play

- Click a glowing hotspot (or press 1-3 / Tab + Enter): Mira walks over and uses it.
- Brass key (+50), old map (+50); the cellar door needs both: win +100, plus 25 bonus per lantern left.
- A locked door without both items costs 1 lantern. Lose all 3 lanterns or run out of night (3:00 timer) and the game ends.
- HUD: scene + night timer on the left, score in the middle, 3 lanterns on the right; a one-line dialogue panel and a 2-slot inventory strip at the bottom.

## Run it

```sh
node serve.ts
# open http://localhost:8080
```

Local measurement: `node --check` passes on all 8 source modules; `MAKEFUN_OUTPUT_DIR=out node main.ts` exits 0, dossier.json 417,286 bytes (< 1.5 MiB); 4 real rendered screenshots 1280x720, 60-74 KB each. Fee $0 (no_entry_fee).

## Layout

- `main.ts` — entrypoint: copies `game/` + `screenshots/` to `/output` and writes `dossier.json`
- `game/index.html` — the page; `game/src/` — the game, one file per job (`config`, `random`, `story`, `world`, `render`, `input`, `shots`, `main`)
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged
- `screenshots/` — real renders of this game's own code

Built for the [make.fun best point and click game bounty](https://make.fun/bounty/best-point-and-click-game-20261206-2000).
