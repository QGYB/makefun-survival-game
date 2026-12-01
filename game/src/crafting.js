import { FIRE_RADIUS, distance } from './config.js';
import { applySalve } from './forage.js';
import { setTrap } from './traps.js';
import { announce, burst } from './world.js';

export const recipes = [
  { name: 'Eat berries', icon: 'berries', cost: { berries: 1 }, use(world, player, sound) {
    player.hunger = Math.min(100, player.hunger + 28);
    burst(world, player.x, player.y - 61, 'Hunger restored', '#ffbf92');
    sound('berries');
  } },
  { name: 'Campfire', icon: 'fire', cost: { wood: 4, stone: 2 }, use(world, player, sound) {
    world.fires.push({ kind: 'fire', x: player.x, y: player.y, fuel: 48 });
    built(world, player, sound, 'Campfire lit');
  } },
  { name: 'Lean-to', icon: 'shelter', cost: { wood: 6, stone: 3 }, use(world, player, sound) {
    world.shelters.push({ kind: 'shelter', x: player.x, y: player.y });
    built(world, player, sound, 'Lean-to built');
  } },
  { name: 'Stoke fire', icon: 'fuel', cost: { wood: 1 }, use(world, player, sound) {
    const fire = nearbyFire(world, player);
    fire.fuel = Math.min(48, fire.fuel + 25);
    announce(world, 'Fire stoked');
    sound('build');
  } },
  { name: 'Light torch', icon: 'torch', cost: { wood: 2 }, use(world, player, sound) {
    player.torchUntil = world.time + 16;
    built(world, player, sound, 'Torch lit');
  } },
  { name: 'Salve', icon: 'salve', cost: { herbs: 2 }, use: applySalve },
  { name: 'Snare trap', icon: 'trap', cost: { wood: 3, stone: 2 }, use(world, player, sound) {
    setTrap(world, player);
    built(world, player, sound, 'Snare set');
  } },
  { name: 'Hatchet', icon: 'hatchet', cost: { wood: 5, stone: 3 }, use(world, player, sound) {
    player.hatchet = true;
    built(world, player, sound, 'Hatchet forged · +1 per swing');
  } },
];

function built(world, player, sound, label) {
  announce(world, label);
  burst(world, player.x, player.y - 72, label, '#ffdb9f');
  sound('build');
}

function nearbyFire(world, player) {
  return world.fires.find(fire => distance(fire, player) < 72);
}

export function actionStatus(slot, world, player) {
  const recipe = recipes[slot - 1];
  if (slot === 8 && player.hatchet) return 'EQUIPPED';
  if (Object.entries(recipe.cost).some(([kind, amount]) => player.bag[kind] < amount)) return 'NEED SUPPLIES';
  if (slot === 1 && player.hunger >= 99.5) return 'FULL';
  if (slot === 6 && player.health >= 100) return 'FULL HEALTH';
  if (slot === 4 && !nearbyFire(world, player)) return 'NEAR FIRE ONLY';
  if (slot === 4 && nearbyFire(world, player).fuel >= 47.5) return 'FIRE FULL';
  if (slot === 5 && player.torchUntil > world.time) return 'BURNING';
  if ((slot === 2 || slot === 3) && [...world.fires, ...world.shelters].some(site => distance(site, player) < 68)) return 'NEED SPACE';
  if (slot === 7 && world.traps.some(trap => !trap.snapped && distance(trap, player) < 52)) return 'NEED SPACE';
  return 'READY';
}

export function useAction(slot, world, player, sound) {
  const recipe = recipes[slot - 1];
  if (!recipe) return;
  const status = actionStatus(slot, world, player);
  if (status !== 'READY') {
    announce(world, recipe.name + ' · ' + status.toLowerCase());
    return;
  }
  for (const [kind, amount] of Object.entries(recipe.cost)) player.bag[kind] -= amount;
  recipe.use(world, player, sound);
}

export function tendFires(world, dt) {
  for (const fire of world.fires) {
    const covered = world.shelters.some(shelter => distance(fire, shelter) < FIRE_RADIUS);
    const drain = world.phase === 'Night' ? 1 + (covered ? 0 : world.rain * 1.4) : .14;
    fire.fuel = Math.max(0, fire.fuel - drain * dt);
  }
}
