import { STEP, distance } from './config.js';

export const SHOT_SEED = 81047;

const route = [
  { node: 0, count: 4 }, { node: 1, count: 4 }, { node: 3, count: 4 },
  { node: 9, count: 4 }, { node: 7, count: 3 }, { node: 5, count: 3 },
  { x: 699, y: 475, slot: 2 },
];

export function stageShot(name, state, advance) {
  const { world, player } = state;
  const finish = { day: 22.4, craft: 28.3, night: 56.3, dawn: 72.9 }[name] ?? 22.4;
  // The cover ends with a fresh berry pickup. The other routes stay at the fire through dawn.
  const plan = route.concat({ x: 785, y: 454, slot: 3, wait: name === 'craft' ? 27.8 : 0 }, name === 'day'
    ? [{ x: 640, y: 418, wait: 21.9 }, { node: 2, count: 1 }]
    : [{ x: 744, y: 486, wait: 27 }, { x: 744, y: 484, slot: name === 'craft' ? 0 : 1 }]);
  let index = 0;
  let hits = 0;
  while (world.time + STEP / 2 < finish && player.health > 0) {
    const action = plan[index];
    const control = { x: 0, y: 0 };
    if (action) {
      const node = world.nodes[action.node];
      const target = node || action;
      const gap = distance(player, target);
      if (gap > (node ? 47 : 3)) {
        control.x = (target.x - player.x) / gap;
        control.y = (target.y - player.y) / gap;
      } else if (!action.wait || world.time >= action.wait) {
        if (node && player.readyAt <= world.time) {
          const gathered = player.gathered;
          control.target = node;
          advance(STEP, control);
          hits += Number(player.gathered > gathered);
          if (hits >= action.count || !node.stock) { index += 1; hits = 0; }
          continue;
        }
        if (!node) { control.slot = action.slot; index += 1; }
      }
    }
    if (name !== 'day' && world.time > 62 && player.hunger < 60 && player.bag.berries) control.slot = 1;
    advance(STEP, control);
  }
  return name === 'day' ? { x: 603, y: 376 } : null;
}
