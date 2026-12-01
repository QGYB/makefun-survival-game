# Emberfall Vale
[![make.fun · best-survival-game-20261130-2200](https://make.fun/badge/best-survival-game-20261130-2200.svg)](https://make.fun/bounty/best-survival-game-20261130-2200)
[![rank](https://make.fun/badge/best-survival-game-20261130-2200/QGYB/makefun-survival-game/rank.svg)](https://make.fun/bounty/best-survival-game-20261130-2200)
[![reward](https://make.fun/badge/best-survival-game-20261130-2200/QGYB/makefun-survival-game/reward.svg)](https://make.fun/bounty/best-survival-game-20261130-2200)

Gather provisions in a mountain clearing and survive to the third dawn. At dusk, settle within reach of a fire or spend wood on a torch to keep the wolves back while you move.

## Play locally

```sh
python3 -m http.server 8080 --directory game
```

Open [the game](http://localhost:8080) in a desktop browser and press Space or click to start. All artwork and sound are produced by the local game code.

| Input | Action |
| --- | --- |
| WASD or arrow keys | Move |
| Hold left click | Gather or strike within reach |
| 1 | Eat a berry for 24 hunger and up to 8 health |
| 2 | Build a campfire for 4 wood and 2 stone |
| 3 | Build a lean-to for 6 wood and 3 stone |
| 4 | Spend 1 wood to feed a nearby fire |
| 5 | Spend 2 wood on a portable torch |
| P or Esc | Pause or resume |
| M | Toggle sound |
| Space after the ending | Start a fresh run |

## Field guide

- Gather from pines, rock piles and the red berry shrubs. A full circuit leaves enough material to build camp and reserve fuel.
- A lit campfire holds wolves at the edge of its light. An exposed fire loses fuel faster in rain. Build a nearby lean-to to cover it.
- A lean-to slows nighttime hunger while you stand nearby and heals you while you are well fed. Starvation drains health and low hunger slows movement.
- The torch gives you a small moving refuge for a short time. Every torch costs enough wood to feed the campfire twice, so save it for an exposed crossing or a dash for supplies.
- Wolves withdraw at dawn. Restock during daylight before the larger packs arrive on later nights.

## Captures and local packaging

The browser can replay the four capture routes through the regular game update loop. Use `?shot=day`, `?shot=night`, `?shot=craft` or `?shot=dawn` and a 1280 × 720 viewport. The night replay lights the portable torch while the pack closes in.

Use Node.js 22.18 or later. Point the packager at a fresh directory to copy the local game and captures and build the reproducible dossier.

```sh
MAKEFUN_OUTPUT_DIR="$(mktemp -d)" node main.ts
```

The project is distributed under the [MIT license](LICENSE).
