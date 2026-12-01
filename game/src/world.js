import { CYCLE, DAWN, NIGHT, clamp, randomStream } from './config.js';

const clearing = [
  ['wood', 410, 388], ['stone', 523, 451], ['herbs', 675, 404],
  ['berries', 738, 494], ['wood', 875, 502], ['stone', 934, 429],
  ['berries', 496, 536], ['herbs', 341, 523], ['wood', 789, 355],
  ['stone', 319, 404], ['wood', 178, 524], ['herbs', 1021, 528],
  ['berries', 1078, 378], ['wood', 1120, 474], ['stone', 1134, 559],
  ['wood', 151, 358], ['wood', 255, 476], ['wood', 1182, 354],
  ['herbs', 254, 562], ['stone', 766, 577], ['wood', 457, 595],
  ['berries', 966, 550], ['wood', 971, 320], ['stone', 587, 349],
];

export function createWorld(seed = 3019) {
  const random = randomStream(seed);
  const nodes = clearing.map(([kind, x, y], id) => ({
    id, kind, x, y, style: random(), stock: kind === 'herbs' ? 5 : 4, regrowAt: 0,
  }));
  return {
    seed, nodes, time: 8, cycle: 8, night: 1, survived: 0, phase: 'Day',
    darkness: 0, rain: 0, flash: 0, nextLightning: Infinity,
    fires: [], shelters: [], traps: [], wolves: [], boars: [], effects: [],
    wolfAt: Infinity, boarAt: Infinity, wave: 0,
    notice: 'Gather before sundown', noticeUntil: 13,
    events: { herbs: 0, salves: 0, snaps: 0, boars: 0, charges: 0, lightning: 0 },
  };
}

export function announce(world, label, duration = 3) {
  world.notice = label;
  world.noticeUntil = world.time + duration;
}

export function burst(world, x, y, label, color) {
  const previous = world.effects.findIndex(effect => effect.x === x && effect.y === y && effect.label === label);
  if (previous >= 0) world.effects.splice(previous, 1);
  world.effects.push({ x, y, label, color, since: world.time });
}

export function advanceWorld(world, dt, sound) {
  world.time += dt;
  world.cycle = world.time % CYCLE;
  world.night = Math.floor(world.time / CYCLE) + 1;
  const hour = world.cycle;
  const phase = hour < 4 || hour >= DAWN ? 'Dawn' : hour >= NIGHT ? 'Night' : hour >= 39 ? 'Dusk' : 'Day';
  if (phase === 'Night' && world.phase !== phase) {
    world.wolfAt = world.time;
    world.boarAt = world.night >= 2 ? world.time + 1.8 : Infinity;
    world.nextLightning = world.night >= 2 ? world.time + 5.5 : Infinity;
    world.wave = 0;
    announce(world, world.night >= 2 ? 'Storm rising · Bramble boars are out' : 'The wolves are out', 5);
    sound('howl');
  }
  if (hour >= DAWN && world.survived < world.night) {
    world.survived = world.night;
    announce(world, 'Dawn ' + world.survived + ' of 3 · The pack retreats', 7);
    sound('dawn');
  }
  world.phase = phase;
  world.darkness = hour >= DAWN ? clamp(1 - (hour - DAWN) / 4) : clamp((hour - 39) / 9);
  const rainStrength = world.night >= 2 ? 1 : .38;
  world.rain = rainStrength * clamp(Math.min((hour - 44) / 4, (73 - hour) / 3));
  world.flash = Math.max(0, world.flash - dt * 1.65);
  if (phase === 'Night' && world.time >= world.nextLightning) {
    world.flash = .93;
    world.events.lightning++;
    world.nextLightning += 7.8;
    sound('thunder');
  }
  world.effects = world.effects.filter(effect => world.time - effect.since < 1.35);
  for (const node of world.nodes) {
    if (!node.stock && world.time >= node.regrowAt) node.stock = node.kind === 'herbs' ? 5 : 4;
  }
}
