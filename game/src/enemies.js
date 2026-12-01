import { FIRE_RADIUS, clamp, distance } from './config.js';
import { wound } from './player.js';

const dens = [
  { x: 230, y: 438 }, { x: 1070, y: 415 }, { x: 979, y: 582 },
  { x: 362, y: 294 }, { x: 276, y: 581 }, { x: 903, y: 294 },
];

export function advanceWolves(world, player, dt, sound) {
  const hunting = world.phase === 'Night';
  if (hunting && world.time >= world.wolfAt && world.wave < 4 + world.night) {
    const home = dens[world.wave % dens.length];
    world.wolves.push({
      ...home, home, kind: 'wolf', health: 3, maxHealth: 3, facing: 1,
      orbit: world.wave % 2 ? -1 : 1, gait: world.wave * 4, attackAt: 0,
    });
    world.wave++;
    world.wolfAt = world.time + (world.night === 1 ? 3.25 : 2.6);
  }
  for (const wolf of world.wolves) {
    if (wolf.health <= 0 || wolf.heldUntil > world.time) continue;
    const gap = distance(player, wolf);
    const fire = world.fires.find(site => site.fuel > 0 && (
      distance(site, wolf) < FIRE_RADIUS - 12 ||
      (distance(site, player) < FIRE_RADIUS && distance(site, wolf) < FIRE_RADIUS + 38)
    ));
    const torch = player.torchUntil > world.time && gap < 119;
    const ward = fire || (torch ? player : null);
    const target = hunting ? ward ?? player : wolf.home;
    const recoiling = wolf.recoilUntil > world.time;
    let angle = Math.atan2(target.y - wolf.y, target.x - wolf.x);
    if (hunting && (recoiling || ward)) {
      const radius = fire ? FIRE_RADIUS : 93;
      angle += recoiling || distance(ward, wolf) < radius ? Math.PI : wolf.orbit * 1.45;
    }
    const pace = hunting ? (ward ? 79 : 86 + world.night * 8) : 65;
    let vx = Math.cos(angle) * pace;
    let vy = Math.sin(angle) * pace;
    if (hunting) {
      for (const other of world.wolves) {
        const spacing = distance(wolf, other);
        if (spacing > 0 && spacing < 57) {
          vx += (wolf.x - other.x) * (57 / spacing - 1) * 3;
          vy += (wolf.y - other.y) * (57 / spacing - 1) * 3;
        }
      }
    }
    if (!hunting || recoiling || ward || gap > 25) {
      wolf.x = clamp(wolf.x + vx * dt, 12, 1268);
      wolf.y = clamp(wolf.y + vy * dt, 280, 598);
    }
    wolf.facing = Math.sign(hunting && ward ? player.x - wolf.x : vx) || wolf.facing;
    if (hunting && gap < 31 && !ward && !recoiling && wolf.attackAt <= world.time) {
      wolf.attackAt = world.time + 1.05;
      wound(player, world, 15, sound);
    }
  }
  world.wolves = world.wolves.filter(wolf => wolf.health > 0 && (hunting || distance(wolf, wolf.home) > 6));
}
