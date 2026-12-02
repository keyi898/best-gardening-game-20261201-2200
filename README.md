# Thistlebrook Garden

[![make.fun](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/keyi898/best-gardening-game-20261201-2200/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/keyi898/best-gardening-game-20261201-2200/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme)

A complete, original gardening game that runs offline in a desktop browser: plant, water and pick eight invented crops across twelve beds through a 56-day year of four seasons, where soil moisture carries between days, every crop pays off on its own schedule and loves one season, and the goal is 600 coins before Winter ends.

## How to play

- Serve locally with `node serve.ts`, then open the local address it prints.
- Mouse works the bed under the tool in hand; keys 1–4 switch tools (Plant, Watering can, Harvest, Clear).
- Click a seed row in the inventory to choose a crop; B buys a seed (Shift+B buys five), S sells the picked basket, N ends the day.
- Arrow keys or WASD move the bed cursor; Space works the cursor bed. H shows help, P pauses, M toggles sound.
- Crops grow only on watered days. Two dry days wilt a crop. In its favourite season a crop grows a day faster and sells for 30% more — fast Dawn Radishes in Spring fund slow Moon Melons in Summer.

## Structure

- `game/index.html` — the page; loads `game/src/main.js` as an ES module. No network requests, no libraries.
- `game/src/config.js` — tuning: year, seasons, crop table, tools.
- `game/src/random.js` — seeded deterministic random numbers.
- `game/src/garden.js` — beds and soil moisture state.
- `game/src/crops.js` — growth stages and overnight growth rules.
- `game/src/input.js` — keyboard and mouse input.
- `game/src/render.js` — canvas drawing: beds, plants at every stage, watering can, particles.
- `game/src/hud.js` — season calendar, coins, seed and harvest inventory, overlays.
- `game/src/shots.js` — deterministic `?shot=` screenshot staging.
- `game/src/main.js` — game state, rules wiring, sound, main loop.
- `main.ts` — hand-in program; `vendor/makefun-game.ts` — the kit library, unchanged; `serve.ts` — local static server; `shots.json` — screenshot list.

## Hand-in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

This copies `game/` and `screenshots/` into `out/` and writes `out/dossier.json`. Screenshots are staged with `?shot=cover&seed=7` (and sprouts / harvest / winter) as listed in `shots.json`.
