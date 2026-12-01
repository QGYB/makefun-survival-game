import { advanceBoars, resolveBoarHits } from './boars.js';
import { tendFires, useAction } from './crafting.js';
import { advanceWolves } from './enemies.js';
import { swingAt } from './forage.js';
import { advancePlayer, createPlayer } from './player.js';
import { triggerTraps } from './traps.js';
import { advanceWorld, createWorld } from './world.js';

export function newGame(seed, screen = 'start') {
  return { world: createWorld(seed), player: createPlayer(), screen };
}

export function advance(state, input, dt, sound = () => {}) {
  if (state.screen !== 'play') return;
  const { world, player } = state;
  advanceWorld(world, dt, sound);
  advancePlayer(player, world, input, dt);
  if (input.target) swingAt(world, player, input.target, sound);
  if (input.slot) useAction(input.slot, world, player, sound);
  tendFires(world, dt);
  advanceWolves(world, player, dt, sound);
  advanceBoars(world, player, dt, sound);
  triggerTraps(world, sound);
  resolveBoarHits(world, player, sound);
  if (!player.health) state.screen = 'lost';
  else if (world.survived >= 3) state.screen = 'won';
}
