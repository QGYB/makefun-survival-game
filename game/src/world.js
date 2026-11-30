import { CYCLE, NIGHT_START, NIGHT_END, clamp } from './config.js';

export function seededRandom(seed) {
  let value = seed >>> 0;
  return () => {
    value = (Math.imul(1664525, value) + 1013904223) >>> 0;
    return value / 4294967296;
  };
}

function resource(kind, x, y, style = 0) {
  return { kind, x, y, style, stock: kind === 'berries' ? 3 : 4, depletedAt: 0 };
}

export function createWorld(seed) {
  const random = seededRandom(seed);
  const nodes = [
    resource('wood', 459, 435, 3), resource('stone', 575, 342, 1),
    resource('berries', 603, 388, 2), resource('wood', 847, 513, 4),
    resource('stone', 365, 524, 2), resource('berries', 509, 563, 3),
    resource('wood', 289, 390, 1), resource('berries', 933, 365, 1),
    resource('wood', 790, 331, 5), resource('stone', 977, 535, 2),
  ];
  for (const side of [0, 1]) {
    for (let i = 0; i < 13; i += 1) {
      const x = 38 + random() * 245;
      nodes.push(resource(i % 6 === 0 ? 'berries' : i % 7 === 0 ? 'stone' : 'wood',
        side ? 1280 - x : x, 295 + random() * 310, i + side * 13));
    }
  }
  return {
    seed, random, nodes, fires: [], shelters: [], wolves: [], effects: [],
    time: 8, phase: 'Day', night: 1, survived: 0, darkness: 0, rain: 0,
    spawnAt: 48, event: '', eventUntil: 0,
  };
}

export function announce(world, text, seconds = 3) {
  world.event = text;
  world.eventUntil = world.time + seconds;
}

export function burst(world, x, y, label, color) {
  world.effects.push({ x, y, label, color, born: world.time });
}

export function advanceWorld(world, dt) {
  world.time += dt;
  const hour = world.time % CYCLE;
  world.night = Math.floor(world.time / CYCLE) + 1;
  const phase = hour < 5 || hour >= NIGHT_END ? 'Dawn' : hour < 40 ? 'Day' : hour < NIGHT_START ? 'Dusk' : 'Night';
  if (phase !== world.phase) {
    if (phase === 'Night') announce(world, 'The pack has entered the clearing', 5);
    if (phase === 'Dawn') {
      world.survived = world.night;
      announce(world, 'Dawn breaks • Night ' + world.survived + ' survived', 8);
    }
    world.phase = phase;
  }
  world.darkness = hour >= NIGHT_END ? clamp((CYCLE - hour) / 6, 0, 1) : clamp((hour - 39) / 9, 0, 1);
  world.rain = world.night % 2 === 1
    ? clamp(Math.min((hour - 44) / 9, (73 - hour) / 6), 0, 1) : 0;
  world.effects = world.effects.filter(effect => world.time - effect.born < 1.45);
  for (const node of world.nodes) {
    if (!node.stock && world.time > node.depletedAt + 61) node.stock = node.kind === 'berries' ? 3 : 4;
  }
}
