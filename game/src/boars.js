import { clamp, distance } from './config.js';
import { wound } from './player.js';
import { announce, burst } from './world.js';

const thicket = { x: 1017, y: 362 };

export function advanceBoars(world, player, dt, sound) {
  const hunting = world.phase === 'Night';
  if (hunting && world.time >= world.boarAt && !world.boars.length) {
    world.boars.push({
      ...thicket, kind: 'boar', health: 5, maxHealth: 5, facing: -1,
      mode: 'amble', until: world.time + 2, dx: 0, dy: 0, gait: 3,
    });
    world.events.boars++;
    world.boarAt = world.time + 12;
  }
  for (const boar of world.boars) {
    if (boar.health <= 0 || boar.heldUntil > world.time) continue;
    const gap = distance(player, boar);
    if (!hunting) {
      boar.mode = 'retreat';
      walkToward(boar, thicket, 79, dt);
    } else if (boar.mode === 'windup') {
      if (world.time >= boar.until) {
        boar.mode = 'charge';
        boar.until = world.time + .86;
        world.events.charges++;
        announce(world, 'Bramble boar charging!');
        burst(world, boar.x, boar.y - 18, '', '#ff996d');
        sound('charge');
      }
    } else if (boar.mode === 'charge') {
      const nextX = boar.x + boar.dx * dt * 317;
      const nextY = boar.y + boar.dy * dt * 317;
      boar.x = clamp(nextX, 14, 1266);
      boar.y = clamp(nextY, 280, 599);
      if (world.time >= boar.until || boar.x !== nextX || boar.y !== nextY) {
        boar.mode = 'recover';
        boar.until = world.time + 1.35;
      }
    } else if (boar.mode === 'recover') {
      if (world.time >= boar.until) boar.mode = 'amble';
    } else if (gap < 260 && world.time >= boar.until) {
      const angle = Math.atan2(player.y - boar.y, player.x - boar.x);
      boar.dx = Math.cos(angle);
      boar.dy = Math.sin(angle);
      boar.facing = Math.sign(boar.dx) || boar.facing;
      boar.mode = 'windup';
      boar.until = world.time + .72;
      announce(world, 'Bramble boar lining up a charge', 1.4);
      burst(world, boar.x, boar.y - 19, '', '#ffb47e');
      sound('windup');
    } else if (gap > 34) {
      walkToward(boar, player, 69, dt);
    }
  }
  world.boars = world.boars.filter(boar => boar.health > 0 && (hunting || distance(boar, thicket) > 6));
}

export function resolveBoarHits(world, player, sound) {
  for (const boar of world.boars) {
    if (boar.mode !== 'charge' || distance(boar, player) >= 35) continue;
    wound(player, world, 27, sound);
    boar.mode = 'recover';
    boar.until = world.time + .9;
  }
}

function walkToward(actor, point, speed, dt) {
  const gap = distance(actor, point);
  if (gap < 1) return;
  const step = Math.min(gap, speed * dt) / gap;
  actor.facing = Math.sign(point.x - actor.x) || actor.facing;
  actor.x += (point.x - actor.x) * step;
  actor.y += (point.y - actor.y) * step;
}
