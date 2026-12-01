import { ellipse, gradient, polygon, stroke } from './art.js';
import { CYCLE } from './config.js';
import { actionStatus, recipes } from './crafting.js';

const cream = '#fff0cd';
const brass = '#d1aa73';
const muted = '#b6c7b4';
const dark = '#1b2d2e';
const costNames = { wood: 'wood', stone: 'stone', berries: 'berry', herbs: 'herbs' };

export function letter(ctx, value, x, y, size, color = cream, align = 'left', face = 'sans') {
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.font = face === 'serif' ? 'bold ' + size + 'px Georgia, serif' : 'bold ' + size + 'px Arial, sans-serif';
  ctx.fillText(value, x, y);
}

export function panel(ctx, x, y, w, h, fill = dark, border = '#826d54') {
  const cut = 8;
  polygon(ctx, fill, [[x + cut, y], [x + w - cut, y], [x + w, y + cut], [x + w, y + h - cut],
    [x + w - cut, y + h], [x + cut, y + h], [x, y + h - cut], [x, y + cut]], border);
}

function icon(ctx, kind, x, y, size = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size, size);
  if (kind === 'wood' || kind === 'fuel') {
    stroke(ctx, '#a87151', 7, [[-7, 6], [6, -6]]);
    stroke(ctx, '#e3bc86', 2, [[-6, 4], [6, -7]]);
    ellipse(ctx, '#f0d09d', -7, 6, 3, 2.4);
  } else if (kind === 'stone') {
    polygon(ctx, '#a8beb3', [[-10, 6], [-8, -2], [-2, -8], [7, -6], [11, 3], [6, 8], [-7, 8]], '#617870');
    polygon(ctx, '#d0d6b9', [[-8, -2], [-2, -8], [7, -6], [2, -1]]);
  } else if (kind === 'berries') {
    stroke(ctx, '#a9bd77', 1.7, [[-4, -5], [0, -9], [5, -9]]);
    [[-5, -1], [5, -1], [0, 6]].forEach(([a, b]) => ellipse(ctx, '#df817c', a, b, 4.6, 4.5));
  } else if (kind === 'herbs') {
    stroke(ctx, '#9cba79', 2.3, [[-5, 8], [0, -1], [0, -5]]);
    for (let p = 0; p < 5; p++) {
      const angle = p * 1.257;
      ellipse(ctx, '#e7f2c0', Math.cos(angle) * 4, -3 + Math.sin(angle) * 4, 4, 3, angle);
    }
    ellipse(ctx, '#d8b773', 0, -3, 2.3, 2.3);
  } else if (kind === 'fire' || kind === 'torch') {
    if (kind === 'torch') stroke(ctx, '#c08a5b', 3.6, [[-5, 9], [0, 2]]);
    polygon(ctx, '#f3935a', [[-7, 4], [-8, -2], [-4, -1], [0, -10], [5, -5], [8, 0], [5, 5], [1, 7]]);
    polygon(ctx, '#ffe0a0', [[-3, 4], [1, -4], [4, 1], [3, 5], [0, 6]]);
  } else if (kind === 'shelter') {
    polygon(ctx, '#d3aa71', [[-11, 6], [-2, -9], [4, -8], [11, 6]], '#ad7958');
    polygon(ctx, '#47564c', [[-6, 6], [-1, -3], [4, 6]]);
  } else if (kind === 'salve') {
    polygon(ctx, '#c8e39b', [[-4, -7], [4, -7], [4, -3], [8, 1], [7, 8], [-7, 8], [-8, 1], [-4, -3]], '#6a8d71');
    stroke(ctx, '#eac899', 3, [[-4, -8], [4, -8]]);
    stroke(ctx, '#526b53', 1.6, [[0, 0], [0, 6]]);
    stroke(ctx, '#526b53', 1.6, [[-3, 3], [3, 3]]);
  } else if (kind === 'trap') {
    ellipse(ctx, '#e6c689', 0, 2, 10, 5.8);
    ellipse(ctx, dark, 0, 2, 7.9, 3.9);
    stroke(ctx, '#c89465', 2.6, [[-9, 4], [-9, -5]]);
    stroke(ctx, '#c89465', 2.6, [[8, 4], [8, -5]]);
  } else {
    stroke(ctx, '#c28d5c', 3.1, [[-6, 9], [4, -8]]);
    polygon(ctx, '#c5d7c4', [[0, -5], [4, -10], [10, -7], [9, 1], [5, 0]], '#84978b');
  }
  ctx.restore();
}

function meter(ctx, label, value, x, color) {
  letter(ctx, label, x, 43, 17, cream);
  letter(ctx, Math.ceil(value), x + 113, 43, 17, cream, 'right');
  ctx.fillStyle = '#4b5350';
  ctx.fillRect(x, 51, 113, 6);
  ctx.fillStyle = color;
  ctx.fillRect(x, 51, 113 * value / 100, 6);
}

function header(ctx, world, player) {
  panel(ctx, 18, 15, 291, 78);
  letter(ctx, 'Emberfall Vale', 34, 53, 32, cream, 'left', 'serif');
  letter(ctx, 'SURVIVE THREE DAWNS', 36, 76, 12, brass);
  for (let i = 0; i < 3; i++) {
    const x = 244 + 18 * i;
    polygon(ctx, i < world.survived ? '#ffce80' : '#475a54',
      [[x - 5, 71], [x, 65], [x + 5, 71], [x, 77]], '#ba9b71');
  }
  panel(ctx, 323, 15, 289, 78);
  meter(ctx, 'HEALTH', player.health, 342, '#e98677');
  meter(ctx, 'HUNGER', player.hunger, 478, '#e3b76a');
  if (player.hatchet) {
    icon(ctx, 'hatchet', 349, 75, .66);
    letter(ctx, 'HATCHET EQUIPPED', 363, 79, 12, muted);
  } else {
    letter(ctx, 'GEAR  /  FIELD TOOLS', 342, 79, 12, muted);
  }
  panel(ctx, 626, 15, 246, 78);
  const phase = world.phase === 'Night' && world.night >= 2 ? 'Night storm' : world.phase;
  const number = world.phase === 'Dawn' ? world.survived : world.night;
  letter(ctx, phase.toUpperCase() + '  /  ' + number, 643, 43, 19, cream);
  letter(ctx, world.phase === 'Dawn' ? 'MORNING FOG' : world.phase === 'Night' ? 'PREDATORS ACTIVE' : 'GATHER & PREPARE', 644, 65, 12, muted);
  const start = 644;
  for (const [a, b, shade] of [[0, 39, '#dbb770'], [39, 48, '#d08064'], [48, 70, '#859cc9'], [70, 76, '#e2b5a0']]) {
    ctx.fillStyle = shade;
    ctx.fillRect(start + 210 * a / CYCLE, 75, 210 * (b - a) / CYCLE, 3);
  }
  const marker = start + 210 * world.cycle / CYCLE;
  polygon(ctx, cream, [[marker - 3, 73], [marker + 3, 73], [marker, 81]]);
  panel(ctx, 886, 15, 376, 78);
  letter(ctx, 'SATCHEL', 903, 37, 12, brass);
  for (const [i, kind] of ['wood', 'stone', 'berries', 'herbs'].entries()) {
    const x = 905 + i * 89;
    icon(ctx, kind, x + 9, 57, .86);
    letter(ctx, player.bag[kind], x + 26, 64, 22);
    letter(ctx, kind.toUpperCase(), x, 81, 11, muted);
  }
}

export function slotAt(point) {
  if (point.y < 625 || point.y > 692 || point.x < 19 || point.x >= 1261) return 0;
  const index = Math.floor((point.x - 19) / 156);
  return (point.x - 19) % 156 <= 150 ? index + 1 : 0;
}

function actionBar(ctx, world, player, input) {
  ctx.fillStyle = gradient(ctx, 581, 720, ['#19252400', '#172726c4', '#142223']);
  ctx.fillRect(0, 581, 1280, 139);
  letter(ctx, 'FIELD ACTIONS', 20, 615, 13, brass);
  letter(ctx, 'WASD / ARROWS  Move     •     CLICK  Gather / Strike     •     P  Pause     •     M  ' + (input.muted ? 'Sound off' : 'Sound on'), 1260, 615, 13, muted, 'right');
  const hover = input.pointer ? slotAt(input.pointer) : 0;
  recipes.forEach((recipe, index) => {
    const x = 19 + index * 156;
    const status = actionStatus(index + 1, world, player);
    const active = status === 'READY' || status === 'EQUIPPED' || status === 'BURNING';
    panel(ctx, x, 625, 150, 67, hover === index + 1 ? '#354540' : active ? '#283b32' : '#233130',
      status === 'EQUIPPED' ? '#c0d68a' : active ? '#cfaa68' : '#70644f');
    ctx.fillStyle = active ? '#af8c58' : '#565950';
    ctx.fillRect(x + 8, 634, 18, 18);
    letter(ctx, index + 1, x + 17, 648, 13, active ? '#212a25' : cream, 'center');
    letter(ctx, recipe.name, x + 32, 649, 16, active ? cream : '#d7d4ba');
    icon(ctx, recipe.icon, x + 129, 642, .72);
    letter(ctx, Object.entries(recipe.cost).map(([kind, amount]) => amount + ' ' + costNames[kind]).join(' + '),
      x + 10, 668, 13, cream);
    letter(ctx, status, x + 10, 685, 10, status === 'EQUIPPED' ? '#d9eda0' : active ? '#edcb8b' : muted);
  });
}

export function drawHud(ctx, state, input) {
  const { world, player } = state;
  header(ctx, world, player);
  actionBar(ctx, world, player, input);
  if (world.noticeUntil > world.time) {
    const width = Math.max(276, world.notice.length * 9.2 + 29);
    panel(ctx, (1280 - width) / 2, 105, width, 33, '#233534f7', '#a99571');
    letter(ctx, world.notice, 640, 127, 16, cream, 'center');
  }
}

export function drawMenu(ctx, state) {
  if (state.screen === 'play') return;
  const copy = {
    start: ['Emberfall Vale', 'Gather by sun. Keep watch by fire.', 'SPACE OR CLICK TO SET OUT'],
    pause: ['A quiet moment', 'The clearing will be here when you return.', 'SPACE OR P TO RESUME'],
    lost: ['The vale fell quiet', 'Dawns survived  ·  ' + state.world.survived + ' / 3', 'SPACE OR CLICK TO TRY AGAIN'],
    won: ['The third dawn', 'You outlasted the storms and the pack.', 'SPACE OR CLICK TO PLAY AGAIN'],
  }[state.screen];
  ctx.fillStyle = '#14252a94';
  ctx.fillRect(0, 0, 1280, 720);
  panel(ctx, 347, 224, 586, 269, '#203432fa', '#ceaa73');
  stroke(ctx, '#8e7754', 1, [[376, 269], [511, 269]]);
  stroke(ctx, '#8e7754', 1, [[769, 269], [904, 269]]);
  letter(ctx, 'SURVIVE THREE DAWNS', 640, 274, 15, brass, 'center');
  letter(ctx, copy[0], 640, 342, 56, cream, 'center', 'serif');
  letter(ctx, copy[1], 640, 384, 21, muted, 'center');
  panel(ctx, 479, 418, 322, 49, '#70593d', '#d9af70');
  letter(ctx, copy[2], 640, 448, 16, cream, 'center');
}
