import { REACH, STEP, distance } from './config.js';
import { advance, newGame } from './simulation.js';

const camp = { x: 621, y: 479 };
const shelter = { x: 712, y: 429 };
const snare = { x: 685, y: 548 };
const watch = { x: 586, y: 467 };

export function stageShot(name) {
  const state = newGame(3019, 'play');
  const { player, world } = state;
  const idle = { x: 0, y: 0 };
  const tick = (control = idle) => advance(state, control, STEP);
  const action = slot => tick({ ...idle, slot });

  function walk(point, reach = 3) {
    while (distance(point, player) > reach && state.screen === 'play') {
      const gap = distance(point, player);
      tick({ x: (point.x - player.x) / gap, y: (point.y - player.y) / gap });
    }
  }

  function wait(until, feed = false) {
    while (world.time < until && state.screen === 'play') {
      if (feed && player.hunger < 68 && player.bag.berries) action(1);
      else tick();
    }
  }

  function harvest(index, count) {
    const node = world.nodes[index];
    walk(node, REACH * .80);
    for (let hit = 0; hit < count && node.stock && state.screen === 'play'; hit++) {
      wait(player.swingAt);
      tick({ ...idle, target: node });
    }
    return { x: node.x, y: node.y - 18 };
  }

  harvest(0, 4);
  harvest(1, 4);
  harvest(6, 3);
  if (name === 'day') {
    harvest(2, 2);
    wait(world.time + .56);
    const pointer = harvest(2, 1);
    wait(world.time + .105);
    return { state, pointer };
  }

  action(8);
  harvest(4, 4);
  harvest(8, 2);
  harvest(5, 4);
  harvest(2, 2);
  harvest(3, 3);
  walk(shelter);
  action(3);
  walk(camp);
  action(2);
  walk(snare);
  if (name === 'craft') {
    action(7);
    walk({ x: 752, y: 531 });
    wait(world.time + .15);
    return { state, pointer: null };
  }

  walk(watch);
  if (name === 'dawn') {
    wait(65.5, true);
    walk({ x: 421, y: 531 });
    action(7);
    while (player.health === 100 && world.time < 69.3) tick();
    walk(watch);
    wait(71.85, true);
    if (player.health < 100) action(6);
    wait(world.time + .33);
    return { state, pointer: null };
  }
  wait(69.75, true);
  wait(119, true);
  action(4);
  walk(snare);
  action(7);
  walk({ x: 567, y: 534 });
  wait(127.7, true);
  action(5);
  wait(129.88);
  return { state, pointer: null };
}
