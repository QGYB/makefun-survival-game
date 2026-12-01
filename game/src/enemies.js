import { CYCLE, FIRE_RADIUS, distance } from './config.js';
import { TORCH_RADIUS, torchWardsWolf } from './torch.js';
import { injurePlayer } from './player.js';

const ENTRANCES = [[239, 482], [1037, 394], [1044, 570], [390, 289], [260, 586], [889, 288]];

function keepPackSpaced(wolves, wolf, dt) {
  for (const neighbor of wolves) {
    if (neighbor === wolf || neighbor.health <= 0) continue;
    const gap = distance(wolf, neighbor);
    if (gap <= 0 || gap >= 67) continue;
    const push = (67 - gap) * 2.6 * dt / gap;
    wolf.x += (wolf.x - neighbor.x) * push;
    wolf.y += (wolf.y - neighbor.y) * push;
  }
}

export function advanceWolves(world, player, dt, sound) {
  if (world.phase !== 'Night') {
    world.spawnAt = Math.floor((world.time + (world.time % CYCLE >= 70 ? 6 : 0)) / CYCLE) * CYCLE + 48;
  } else if (world.time >= world.spawnAt && world.wolves.length < 5 + world.night) {
    const gate = ENTRANCES[Math.round((world.time % CYCLE - 48) / 2.35) % ENTRANCES.length];
    world.wolves.push({
      kind: 'wolf', x: gate[0], y: gate[1], home: gate, health: 2, facing: 1,
      recoilUntil: 0, flashUntil: 0, attackAt: 0, gait: world.random() * 6, stalking: false, orbit: gate[0] < 640 ? 1 : -1,
    });
    if (world.wolves.length === 1) sound('howl');
    world.spawnAt = world.time + Math.max(1.45, 2.35 - (world.night - 1) * 0.35);
  }
  for (const wolf of world.wolves) {
    const fire = world.fires.find(candidate => candidate.fuel > 0 && distance(candidate, wolf) < FIRE_RADIUS + 15);
    const ward = fire || (torchWardsWolf(wolf, player, world) ? player : null);
    const wardRadius = fire ? FIRE_RADIUS : TORCH_RADIUS;
    const leaving = world.phase !== 'Night';
    const recoiling = wolf.recoilUntil > world.time;
    const gap = distance(player, wolf);
    const target = leaving ? { x: wolf.home[0], y: wolf.home[1] } : ward || player;
    const angle = Math.atan2(target.y - wolf.y, target.x - wolf.x);
    wolf.stalking = Boolean(ward && !leaving);
    const heading = angle + (leaving ? 0 : recoiling ? Math.PI : ward ? Math.PI * (distance(ward, wolf) < wardRadius ? 1 : 0.61 * wolf.orbit) : 0);
    const pace = leaving || recoiling ? 105 : ward ? 57 : 76 + world.night * 8;
    if (leaving || recoiling || ward || gap > 23) {
      wolf.x += Math.cos(heading) * pace * dt;
      wolf.y += Math.sin(heading) * pace * dt;
      wolf.facing = Math.cos(leaving ? heading : angle) < 0 ? -1 : 1;
    }
    if (!leaving) keepPackSpaced(world.wolves, wolf, dt);
    if (!leaving && !ward && !recoiling && gap < 28 && wolf.attackAt <= world.time) {
      wolf.attackAt = world.time + 1.05;
      if (injurePlayer(player, world)) sound('hurt');
    }
  }
  world.wolves = world.wolves.filter(wolf => wolf.health > 0 &&
    (world.phase === 'Night' || Math.hypot(wolf.x - wolf.home[0], wolf.y - wolf.home[1]) > 5));
}
