# Gobble Dash — The Great Turkey Escape

[![Gobble Dash — The Great Turkey Escape](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?ref=1z7t9c0x)
[![Rank](https://make.fun/badge/turkey-run-game-01/littlesisterassistant/turkey-run-game-01/rank.svg)](https://make.fun/bounty/turkey-run-game-01?ref=1z7t9c0x)
[![Reward](https://make.fun/badge/turkey-run-game-01/littlesisterassistant/turkey-run-game-01/reward.svg)](https://make.fun/bounty/turkey-run-game-01?ref=1z7t9c0x)

A complete turkey escape game for the [Make the best turkey escape game](https://make.fun/bounty/turkey-run-game-01) bounty on make.fun. Thanksgiving is coming — run 1000 metres from the farmyard to freedom, dodge the carving knives, stay out of the oven, and do not let the farmer catch you.

## How to play

- **WASD / arrow keys** to run, **hold the mouse** to steer
- **Space / click** — flap-dash (short speed burst, 1.8 s cooldown)
- **P** pause · **M** mute · **Enter** start · **R** restart

The farmer chases, spots you, and lunges when he gets close — hide behind hay bales to break his line of sight and make him search. Corn is +25, a golden feather is +100, and every metre run is a point. Three lives: a knife or the farmer's hands cost one, and standing in the oven cooks your heat meter. Reach 1000 m to escape; lose all three lives and dinner is served.

## How it works

`game/` is plain static files — no build step, no network, no libraries. Open `game/index.html` in a desktop browser (or `node serve.ts` and visit http://localhost:8080) and play. `main.ts` (Node 22, standard library only) copies `game/` and `screenshots/` to `$MAKEFUN_OUTPUT_DIR` and writes `dossier.json` with `buildDossier` from `vendor/makefun-game.ts`.

Source files, one job each:

- `game/src/config.js` — every tuning number
- `game/src/audio.js` — sounds synthesized with WebAudio
- `game/src/input.js` — keyboard + mouse
- `game/src/world.js` — the scrolling farm, stages, hay bales
- `game/src/turkey.js` — the player
- `game/src/farmer.js` — the chasing farmer
- `game/src/hazards.js` — knives, ovens, corn, feathers
- `game/src/render.js` — HUD, title, pause and end screens
- `game/src/main.js` — the loop and state machine

## Entry

- Competition: [turkey-run-game-01](https://make.fun/bounty/turkey-run-game-01)
- Prize: $250, top 20
