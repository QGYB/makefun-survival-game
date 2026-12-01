import { distance } from './config.js';
import { announce, burst } from './world.js';

export const TORCH_RADIUS = 79;
export const TORCH_SECONDS = 13;
export const TORCH_WOOD = 2;

export function torchTimeLeft(player, world) {
  return Math.max(0, player.torchUntil - world.time);
}

export function lightTorch(player, world) {
  if (torchTimeLeft(player, world)) {
    announce(world, 'Your torch is still burning');
    return false;
  }
  if (player.bag.wood < TORCH_WOOD) {
    announce(world, 'A torch needs two wood');
    return false;
  }
  player.bag.wood -= TORCH_WOOD;
  player.torchUntil = world.time + TORCH_SECONDS;
  announce(world, 'Torch lit • Keep moving', 4);
  burst(world, player.x, player.y - 64, 'Torch lit', '#ffd28a');
  return true;
}

export function torchWardsWolf(wolf, player, world) {
  return torchTimeLeft(player, world) > 0 && distance(wolf, player) < TORCH_RADIUS + 14;
}
