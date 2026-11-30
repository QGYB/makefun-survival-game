import { FIRE_RADIUS, REACH, distance } from './config.js';
import { announce, burst } from './world.js';
import { eatBerries } from './player.js';

export const RECIPES = {
  fire: { wood: 4, stone: 2 },
  shelter: { wood: 6, stone: 3 },
};

export function pickTarget(world, point) {
  let selection = null;
  let best = Infinity;
  for (const target of [...world.nodes, ...world.wolves]) {
    if (target.stock === 0 || target.health === 0) continue;
    const lift = target.kind === 'wood' ? 46 : target.kind === 'wolf' ? 9 : 12;
    const gap = Math.hypot(target.x - point.x, target.y - lift - point.y);
    if (gap < (target.kind === 'wood' ? 62 : 32) && gap < best) {
      selection = target;
      best = gap;
    }
  }
  return selection;
}

export function interact(world, player, target, sound) {
  if (!target || target.stock === 0 || target.health === 0 || player.readyAt > world.time) return;
  if (distance(player, target) > REACH) {
    if (world.eventUntil < world.time || world.event === 'Move closer to reach it') announce(world, 'Move closer to reach it', 1.4);
    return;
  }
  player.facing = target.x < player.x ? -1 : 1;
  player.readyAt = world.time + 0.28;
  player.swing = { x: target.x, y: target.y - 13, until: world.time + 0.24 };
  if (target.kind === 'wolf') {
    target.health -= 1;
    target.recoilUntil = world.time + 0.55;
    target.flashUntil = world.time + 0.19;
    burst(world, target.x, target.y - 19, target.health ? 'Strike' : 'Pack driven back', '#f2dcac');
    sound('strike');
    return;
  }
  const quantity = target.kind === 'wood' ? 2 : 1;
  target.stock -= 1;
  if (!target.stock) target.depletedAt = world.time;
  player.bag[target.kind] += quantity;
  player.gathered += quantity;
  burst(world, target.x, target.y - (target.kind === 'wood' ? 54 : 28), '+' + quantity + ' ' + target.kind, '#ffe3a8');
  sound(target.kind);
}

export function useSlot(slot, world, player, sound) {
  if (slot === 1) {
    if (eatBerries(player, world)) sound('berries');
    else announce(world, 'Gather berries from the red shrubs');
    return;
  }
  const nearFire = world.fires.find(fire => distance(fire, player) < 67);
  if (slot === 4) {
    if (nearFire && player.bag.wood) {
      player.bag.wood -= 1;
      nearFire.fuel = Math.min(48, nearFire.fuel + 21);
      announce(world, 'Fire fed • One wood spent');
      sound('fire');
    } else announce(world, nearFire ? 'Fuel needs one wood' : 'Stand beside a campfire to fuel it');
    return;
  }
  const kind = slot === 2 ? 'fire' : 'shelter';
  const costs = RECIPES[kind];
  const name = kind === 'fire' ? 'Campfire' : 'Lean-to';
  if ([...world.shelters, ...world.fires].some(building => distance(building, player) < 56)) {
    announce(world, 'Leave room between structures');
    return;
  }
  if (Object.entries(costs).some(([material, amount]) => player.bag[material] < amount)) {
    announce(world, name + ' needs ' + costs.wood + ' wood and ' + costs.stone + ' stone');
    return;
  }
  for (const [material, amount] of Object.entries(costs)) player.bag[material] -= amount;
  const structure = { x: player.x, y: player.y };
  if (kind === 'fire') world.fires.push({ ...structure, fuel: 42 });
  else world.shelters.push(structure);
  announce(world, name + ' built');
  burst(world, structure.x, structure.y - 45, name + ' built', '#ffe3a8');
  sound('fire');
}

export function tendFires(world, dt) {
  for (const fire of world.fires) {
    const covered = world.shelters.some(shelter => distance(shelter, fire) < FIRE_RADIUS);
    const drain = world.phase === 'Night' ? 1 + (covered ? 0 : world.rain * 0.92) : 0.12;
    fire.fuel = Math.max(0, fire.fuel - dt * drain);
  }
}
