import { REACH, distance } from './config.js';
import { announce, burst } from './world.js';

export const supplies = {
  wood: { label: 'Wood', unit: 'wood', color: '#e9bc85', lift: 54, hit: 52 },
  stone: { label: 'Stone', unit: 'stone', color: '#c2d6d1', lift: 12, hit: 32 },
  berries: { label: 'Berries', unit: 'berries', color: '#ffa99d', lift: 15, hit: 34 },
  herbs: { label: 'Moonpetals', unit: 'moonpetal', color: '#e0f4b4', lift: 18, hit: 37 },
};

export function selectTarget(world, point) {
  let best = Infinity;
  let selected = null;
  for (const target of [...world.nodes, ...world.wolves, ...world.boars]) {
    if (target.stock === 0 || target.health <= 0) continue;
    const options = supplies[target.kind] ?? { lift: 24, hit: 45 };
    const offset = Math.hypot((target.x - point.x) * .78, target.y - options.lift - point.y);
    if (offset < options.hit && offset < best) {
      best = offset;
      selected = target;
    }
  }
  return selected;
}

export function swingAt(world, player, target, sound) {
  if (!target || target.stock === 0 || target.health <= 0 || player.swingAt > world.time) return;
  if (distance(player, target) > REACH) return;
  player.swingAt = world.time + (player.hatchet ? .23 : .43);
  player.facing = target.x < player.x ? -1 : 1;
  player.swing = { x: target.x, y: target.y - 18, until: world.time + .19 };
  const material = supplies[target.kind];
  if (material) {
    const amount = (target.kind === 'wood' ? 2 : 1) + Number(player.hatchet);
    player.bag[target.kind] += amount;
    target.stock--;
    if (!target.stock) target.regrowAt = world.time + 63;
    if (target.kind === 'herbs') world.events.herbs += amount;
    const label = target.kind === 'berries' && amount === 1 ? 'berry' : material.unit;
    burst(world, target.x, target.y - material.lift - 23,
      '+' + amount + ' ' + label + (target.kind === 'herbs' && amount > 1 ? 's' : ''), material.color);
    sound(target.kind);
    return;
  }
  target.health--;
  target.hitUntil = world.time + .17;
  if (target.kind === 'wolf') target.recoilUntil = world.time + .45;
  burst(world, target.x, target.y - 43, target.health ? 'Strike' : 'Threat down', '#ffdfad');
  sound('strike');
}

export function applySalve(world, player, sound) {
  const healed = Math.min(34, 100 - player.health);
  player.health += healed;
  world.events.salves++;
  announce(world, 'Moonpetal salve · +' + Math.round(healed) + ' health');
  burst(world, player.x, player.y - 64, '+' + Math.round(healed) + ' health', '#dffaab');
  sound('salve');
}
