import { STEP, distance } from './config.js';

export const SHOT_SEED = 81047;

const route = [
  { node: 0, count: 4 }, { node: 1, count: 4 }, { node: 3, count: 4 },
  { node: 9, count: 4 }, { node: 7, count: 3 }, { node: 5, count: 3 },
  { x: 699, y: 475, slot: 2 },
];

export function stageShot(name, state, advance) {
  const { world, player } = state;
  const finish = { day: 22.4, craft: 42.2, night: 55.7, dawn: 75.25 }[name] ?? 22.4;
  // Each replay gathers and pays for its camp through the regular control loop.
  const plan = route.concat({ x: 818, y: 438, slot: 3, wait: name === 'craft' ? 41.1 : 0 });
  if (name === 'day') {
    plan.push({ x: 640, y: 418, wait: 21.9 }, { node: 2, count: 1 });
  } else if (name === 'craft') {
    plan.push({ x: 722, y: 390 });
  } else {
    plan.push({ x: 749, y: 467, wait: 27, slot: 1 });
    if (name === 'dawn') {
      plan.push({ x: 749, y: 467, wait: 74.4 }, { x: 640, y: 442 });
    } else {
      plan.push({ x: 685, y: 465, wait: 53.5 }, { x: 574, y: 465, slot: 5 });
    }
  }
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
