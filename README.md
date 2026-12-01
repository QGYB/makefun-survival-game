# Emberfall Vale

[![make.fun · best-survival-game-20261130-2200](https://make.fun/badge/best-survival-game-20261130-2200.svg)](https://make.fun/bounty/best-survival-game-20261130-2200)
[![rank](https://make.fun/badge/best-survival-game-20261130-2200/QGYB/makefun-survival-game/rank.svg)](https://make.fun/bounty/best-survival-game-20261130-2200)
[![reward](https://make.fun/badge/best-survival-game-20261130-2200/QGYB/makefun-survival-game/reward.svg)](https://make.fun/bounty/best-survival-game-20261130-2200)

You have one clearing and three nights to outlast. Follow the river for supplies. Survive until the third dawn.

## Run locally

Serve `game/` with any static HTTP server, for example `python3 -m http.server 8080 --directory game`. Open `http://localhost:8080` in a desktop browser. The game runs without an internet connection.

## Controls and field guide

WASD or arrows move. Click or hold the left mouse button over a nearby resource or enemy to gather or strike. Space starts or restarts, P or Esc pauses, and M toggles sound. Press a number or click its action plate.

| Key | Action | Cost | Field use |
| --- | --- | --- | --- |
| 1 | Eat berries | 1 berry | Restore hunger. |
| 2 | Campfire | 4 wood, 2 stone | Light a safe perimeter against wolves. |
| 3 | Lean-to | 6 wood, 3 stone | Save hunger at night and shield nearby fires from rain. |
| 4 | Stoke fire | 1 wood | Restore fuel while beside a fire. |
| 5 | Light torch | 2 wood | Carry light and keep wolves at bay for a short time. |
| 6 | Moonpetal salve | 2 herbs | Restore up to 34 health on the spot. |
| 7 | Snare trap | 3 wood, 2 stone | Set a single-use trap at your feet. It damages and holds the first predator to cross it. |
| 8 | Hatchet | 5 wood, 3 stone | Permanently add one unit per swing and shorten the swing cooldown. |

Pale moonpetal flowers mark herb patches. Red berries feed you. Wolves circle firelight and rush gaps in your defenses. From the second night, bramble boars dig in before charging along a visible line. Sidestep the charge or lead it over a snare. Storms burn through exposed fuel faster.

## Why this line works

The first version asked players to gather fuel, build a camp, and keep wolves outside its light. The second night changes that plan. A torch can fend off a wolf, while a charging boar makes a snare or a sidestep worth preparing. Rain increases the value of a lean-to because it protects nearby fuel just as the stronger threat arrives.

The hatchet costs enough timber and stone to compete with an early camp. Building it before sundown pays that cost back over later gathering swings. Berries sustain hunger and moonpetals repair damage, giving each patch a reason to visit even when the other supply is plentiful.

## Screenshot replays

Each `?shot=` route runs a fixed input sequence through the same simulation as normal play, then holds its last frame.

| File | Route | Moment |
| --- | --- | --- |
| 1-night-wolves.jpg | `?shot=night` | Second-night storm, burning campfire, lit torch, set snare, wolves and a boar. |
| 2-day-gather.jpg | `?shot=day` | The wayfarer gathers pale moonpetal herbs. |
| 3-craft-build.jpg | `?shot=craft` | A working camp with a lean-to, fire, trap and owned hatchet. |
| 4-dawn.jpg | `?shot=dawn` | The wayfarer takes a bite while baiting a snare, then uses salve in the fog as the pack retreats. |
