# Gobble Dash — The Great Turkey Escape

[![make.fun](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/c/turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/888chunfeng168/turkey-run-game-01-entry/rank.svg)](https://make.fun/c/turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/888chunfeng168/turkey-run-game-01-entry/reward.svg)](https://make.fun/c/turkey-run-game-01)

A complete, original turkey escape game: a turkey runs from Farmer Jed's oven and carving knife across the farmyard, the barnyard and the kitchen yard — 1500 m to the forest gate. Built for the [turkey-run-game-01 bounty](https://make.fun/c/turkey-run-game-01) on make.fun.

## Play

```sh
node serve.ts
# open http://localhost:8080
```

Or serve `game/` with any static server and open `game/index.html` — it plays with zero network requests.

- **Space / ↑ / click** — jump
- **↓ / S** — slide under the swinging carving knife
- **Shift / X / right-click** — gobble dash (limited charges)
- **Enter** — start / restart, **P** — pause, **M** — mute

Dodge fences, hay bales and pumpkin piles, jump the hot oven, slide under the knife, grab corn (+10) and golden feathers (+50, +1 dash). Every stumble lets Farmer Jed close in — if he catches you, it's Thanksgiving dinner. Reach the forest gate and you're free.

## What's inside

- `game/index.html` + `game/src/*.js` — the whole game, plain static files, no build step, no libraries
- `game/src/config.js` — tuning and palettes; `input.js` — keyboard/mouse/touch; `audio.js` — synthesized WebAudio sounds and music; `world.js` — spawning, stages and collisions; `art.js` — procedural canvas art; `render.js` — backgrounds, HUD and screens; `shots.js` — deterministic screenshot scenes; `main.js` — game loop and states
- `screenshots/` — real renders of the game: title, mid-run, caught, escaped
- `main.ts` — hands `game/` and `screenshots/` to the grader and writes `dossier.json`
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged

All art, sounds and music are original and drawn/synthesized in code — no image or audio files, no external requests.

## Bounty

[Make the best turkey escape game — turkey-run-game-01](https://make.fun/bounty/turkey-run-game-01) · $250 shared by the 20 best entries.
