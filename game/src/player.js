import { FIELD, clamp, distance } from './config.js';
import { burst } from './world.js';

export function createPlayer() {
  return {
    x: 617, y: 449, health: 100, hunger: 79, bag: { wood: 0, stone: 0, berries: 0 },
    facing: 1, moving: false, readyAt: 0, hurtUntil: 0, swing: null, gathered: 0, torchUntil: 0,
  };
}

export function advancePlayer(player, world, control, dt) {
  const length = Math.hypot(control.x, control.y);
  player.moving = length > 0;
  if (length) {
    const stride = (player.hunger < 15 ? 148 : 210) * dt / Math.max(length, 1);
    player.x = clamp(player.x + control.x * stride, FIELD.left, FIELD.right);
    player.y = clamp(player.y + control.y * stride, FIELD.top, FIELD.bottom);
    if (control.x) player.facing = Math.sign(control.x);
  }
  const sheltered = world.shelters.some(shelter => distance(player, shelter) < 66);
  const upkeep = sheltered && world.phase === 'Night' ? 0.32 : world.phase === 'Night' ? 0.86 : 0.49;
  player.hunger = Math.max(0, player.hunger - (upkeep + (length ? 0.21 : 0)) * dt);
  if (!player.hunger) player.health = Math.max(0, player.health - 5 * dt);
  if (sheltered && player.hunger >= 46) player.health = Math.min(100, player.health + 1.6 * dt);
}

export function eatBerries(player, world) {
  if (!player.bag.berries) return false;
  player.bag.berries -= 1;
  player.hunger = Math.min(100, player.hunger + 24);
  player.health = Math.min(100, player.health + 8);
  burst(world, player.x, player.y - 39, '+24 hunger', '#f6cb83');
  return true;
}

export function injurePlayer(player, world) {
  if (player.hurtUntil > world.time) return false;
  player.hurtUntil = world.time + 1.05;
  player.health = Math.max(0, player.health - 16);
  burst(world, player.x, player.y - 42, '−16 health', '#ff8e7a');
  return true;
}
