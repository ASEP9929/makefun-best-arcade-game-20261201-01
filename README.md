# Lumen Drift

[![make.fun](https://make.fun/badge/best-arcade-game-20261201-2000.svg)](https://make.fun/c/best-arcade-game-20261201-2000)
[![rank](https://make.fun/badge/best-arcade-game-20261201-2000/ASEP9929/makefun-best-arcade-game-20261201-01/rank.svg)](https://make.fun/c/best-arcade-game-20261201-2000)
[![reward](https://make.fun/badge/best-arcade-game-20261201-2000/ASEP9929/makefun-best-arcade-game-20261201-01/reward.svg)](https://make.fun/c/best-arcade-game-20261201-2000)

An original arcade game built for the [make.fun best arcade game bounty](https://make.fun/c/best-arcade-game-20261201-2000).

## The game

Pilot a light-skiff through a drifting starfield. Catch falling lumen shards,
dodge void mines, and chain catches to raise your combo multiplier.

- **Move:** arrow keys / WASD or your mouse — the skiff answers in the same frame.
- **Catch:** lumen shards +10, gold shards +50. Catching a shard close to a mine
  pays double — risk is rewarded.
- **Dodge:** void mines cost one of your 3 lives. A mine that slips past just
  beside the skiff pays a +5 near-miss bonus.
- **Waves:** every 18 shards caught starts a faster, denser wave.
- **Score:** the HUD shows your score at the top, lives in the top-left corner,
  and the wave number in the top-right corner. Game over shows your final score.
- **Keys:** `P` pause, `R` restart after game over, `M` mute. Restarts are instant.
- **Sound:** all effects are synthesized live with WebAudio — no audio files.

## Play it

Serve `game/` with any static HTTP server and open `index.html` in desktop
Chrome. No build step, no network requests: every file the game loads lives
under `game/`.

## Layout

- `main.ts` — entry program: copies `game/` and `screenshots/` to `/output`
  and writes `dossier.json` with `buildDossier` from `vendor/makefun-game.ts`.
- `game/index.html` — the page; `game/css/style.css` — cabinet styling.
- `game/js/main.js` — boot and input bindings (keyboard + mouse).
- `game/js/game.js` — state machine, loop, collisions, scoring, waves.
- `game/js/player.js` — the light-skiff: movement and drawing.
- `game/js/fallers.js` — shards, gold shards and mines: spawn, fall, draw.
- `game/js/particles.js` — spark bursts for catches, hits and waves.
- `game/js/hud.js` — HUD, title, pause and game-over screens.
- `game/js/audio.js` — synthesized sound effects (WebAudio, no files).
- `screenshots/` — 4 real renders of the game taken in headless Chromium.

## License

MIT — see [LICENSE](LICENSE).
