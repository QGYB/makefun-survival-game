import { distance } from './config.js';
import { announce, burst } from './world.js';

export function setTrap(world, player) {
  world.traps.push({ kind: 'trap', x: player.x, y: player.y, snapped: false });
}

export function triggerTraps(world, sound) {
  for (const trap of world.traps) {
    if (trap.snapped) continue;
    const target = [...world.wolves, ...world.boars].find(enemy => enemy.health > 0 && distance(enemy, trap) < 28);
    if (!target) continue;
    trap.snapped = true;
    const damage = target.kind === 'boar' ? 3 : 2;
    target.health = Math.max(0, target.health - damage);
    target.heldUntil = world.time + 2.35;
    target.hitUntil = world.time + .25;
    if (target.kind === 'boar') {
      target.mode = 'recover';
      target.until = target.heldUntil + .5;
    }
    world.events.snaps++;
    const victim = target.kind === 'boar' ? 'Bramble boar' : 'Wolf';
    announce(world, 'Snare snapped · ' + victim + ' caught');
    burst(world, trap.x, trap.y - 40, 'SNAP!  −' + damage, '#ffce84');
    sound('snap');
  }
}
