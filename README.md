# Emberfall Vale

[![make.fun · best-survival-game-20261130-2200](https://make.fun/badge/best-survival-game-20261130-2200.svg)](https://make.fun/bounty/best-survival-game-20261130-2200)
[![rank](https://make.fun/badge/best-survival-game-20261130-2200/QGYB/makefun-survival-game/rank.svg)](https://make.fun/bounty/best-survival-game-20261130-2200)
[![reward](https://make.fun/badge/best-survival-game-20261130-2200/QGYB/makefun-survival-game/reward.svg)](https://make.fun/bounty/best-survival-game-20261130-2200)

Survive three nights in a woodland clearing. Forage while you can see the treeline and save enough wood to keep the pack at bay after dark.

## Run it

```sh
python3 -m http.server 8080 --directory game
```

Open [localhost:8080](http://localhost:8080) in a desktop browser.

- Use WASD or the arrow keys to move. Hold left click near a resource to gather it or near a wolf to strike.
- Press **1** to eat berries, **2** to build a campfire, **3** to build a lean-to, or **4** to feed a nearby fire.
- Press **P** to pause or **M** to mute.

## Survive the crossing

Each campfire costs 4 wood and 2 stone. Its light keeps wolves at the edge of the clearing, but rain burns through an exposed fire's fuel faster. Build a lean-to within the firelight for 6 wood and 3 stone to keep the fire dry. Standing beside the lean-to also slows hunger at night and lets you recover health while well fed. Berries restore hunger and a little health.

The third dawn ends the run. Press **Space** to try again after a win or loss.

The four browser captures replay gathering, the first attack, shelter construction, and dawn. Open the game with `?shot=day`, `?shot=night`, `?shot=craft`, or `?shot=dawn` to see those frames.

## Build the dossier

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Requires Node.js 22.18 or later. The game uses Canvas 2D and Web Audio with no external assets. See [LICENSE](LICENSE).
