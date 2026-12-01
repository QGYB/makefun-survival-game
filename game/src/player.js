import { FIELD, clamp, distance } from './config.js';
import { burst } from './world.js';

export function createPlayer() {
  return {
    kind: 'walker', x: 600, y: 486, health: 100, hunger: 86,
    bag: { wood: 0, stone: 0, berries: 0, herbs: 0 }, hatchet: false,
    facing: 1, moving: false, hurtUntil: 0, torchUntil: 0, swingAt: 0, swing: null,
  };
}

export function advancePlayer(player, world, input, dt) {
  const axis = Math.hypot(input.x, input.y);
  player.moving = axis > 0;
  if (axis) {
    const stride = (player.hunger < 14 ? 155 : 218) * dt / Math.max(1, axis);
    player.x = clamp(player.x + input.x * stride, FIELD.left, FIELD.right);
    player.y = clamp(player.y + input.y * stride, FIELD.top, FIELD.bottom);
    if (input.x) player.facing = Math.sign(input.x);
  }
  const covered = world.shelters.some(shelter => distance(player, shelter) < 72);
  const drain = world.phase === 'Night' ? (covered ? .39 : .83) : .46;
  player.hunger = Math.max(0, player.hunger - dt * (drain + (axis ? .21 : 0)));
  if (!player.hunger) player.health = Math.max(0, player.health - 4.8 * dt);
}

export function wound(player, world, amount, sound) {
  if (player.hurtUntil > world.time) return;
  player.hurtUntil = world.time + 1;
  player.health = Math.max(0, player.health - amount);
  burst(world, player.x, player.y - 67, '−' + amount + ' health', '#ff9886');
  sound('hurt');
}
