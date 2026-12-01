import { CYCLE, distance } from './config.js';
import { line, oval, shape } from './art.js';
import { RECIPES } from './crafting.js';
import { TORCH_SECONDS, TORCH_WOOD, torchTimeLeft } from './torch.js';

export const GOLD = '#efbe78';
export const PAPER = '#fff2d7';
export const MUTED = '#bcc8b7';

export function text(ctx, content, x, y, size = 16, color = PAPER, align = 'left', family = 'system-ui', weight = '600') {
  ctx.fillStyle = color;
  ctx.font = weight + ' ' + size + 'px ' + family;
  ctx.textAlign = align;
  ctx.fillText(content, x, y);
}

export function plate(ctx, x, y, w, h, fill = '#142125f7', edge = '#c3aa6c60') {
  shape(ctx, fill, [[x+8,y],[x+w-8,y],[x+w,y+8],[x+w,y+h-8],[x+w-8,y+h],
    [x+8,y+h],[x,y+h-8],[x,y+8]], edge);
}

function drawDial(ctx, x, y, phase, time) {
  const night = phase === 'Night';
  const color = night ? '#d6e9ff' : GOLD;
  oval(ctx, x, y, 25, 25, '#2b4141');
  if (night) {
    oval(ctx, x, y, 11, 11, color);
    oval(ctx, x+5, y-4, 9.5, 9.5, '#2b4141');
  } else {
    oval(ctx, x, y, 7, 7, color);
    for (let i = 0; i < 8; i += 1) {
      const a = i*Math.PI/4;
      line(ctx, color, 1.5, [[x+Math.cos(a)*11,y+Math.sin(a)*11],[x+Math.cos(a)*15,y+Math.sin(a)*15]]);
    }
  }
  ctx.beginPath();
  ctx.arc(x,y,24,-Math.PI/2,-Math.PI/2+(time%CYCLE)/CYCLE*2*Math.PI);
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  ctx.stroke();
}

function materialIcon(ctx, kind, x, y) {
  ctx.save();
  ctx.translate(x,y);
  if (kind === 'wood') {
    line(ctx, '#613e2e', 12, [[-10,7],[7,-8]]);
    line(ctx, '#ba8050', 8, [[-10,5],[7,-9]]);
    oval(ctx, -10, 6, 6, 4, '#efbc76');
    oval(ctx, -10, 6, 3, 2, '#a76c49');
  } else if (kind === 'stone') {
    shape(ctx, '#8da9a8', [[-13,6],[-11,-4],[0,-12],[10,-8],[15,4],[6,9]], '#536f73', 1.4);
    shape(ctx, '#c4cec0', [[-11,-4],[0,-12],[10,-8],[3,-3]]);
    shape(ctx, '#566e73', [[3,-3],[10,-8],[15,4],[6,9]]);
  } else if (kind === 'torch') {
    line(ctx, '#966041', 5, [[-7,13],[4,-3]]);
    shape(ctx, '#ff9c48', [[0,0],[-4,-7],[3,-17],[4,-8],[11,-13],[13,-5],[7,2]]);
    shape(ctx, '#fff1a1', [[2,-1],[1,-6],[7,-10],[8,-3],[5,0]]);
  } else {
    line(ctx, '#aeb772', 2, [[-3,5],[-1,-6],[8,-10]]);
    oval(ctx, 4, -9, 6, 2.6, '#829762');
    for (const [u,v] of [[-7,1],[5,1],[-1,8]]) {
      oval(ctx,u,v,5,5,'#c46669');
      oval(ctx,u-1.8,v-2,1.4,1.4,'#feb0a0');
    }
  }
  ctx.restore();
}

function drawVital(ctx, title, value, x, y, color) {
  text(ctx, title, x, y, 22);
  text(ctx, String(Math.ceil(value)), x+248, y, 22, color, 'right');
  ctx.fillStyle = '#304048';
  ctx.fillRect(x, y+8, 248, 12);
  ctx.fillStyle = color;
  ctx.fillRect(x, y+8, 248*value/100, 12);
  ctx.fillStyle = '#ffffff42';
  ctx.fillRect(x, y+8, 248*value/100, 3);
}

function drawInventory(ctx, player) {
  plate(ctx, 22, 142, 286, 62);
  for (const [index, kind] of ['wood', 'stone', 'berries'].entries()) {
    const x = 28 + index*92;
    materialIcon(ctx, kind, x+20, 169);
    text(ctx, String(player.bag[kind]), x+40, 175, 26);
    text(ctx, kind.toUpperCase(), x+10, 194, 14, MUTED);
  }
}

function drawActions(ctx, world, player) {
  const torch = torchTimeLeft(player, world);
  const fuel = world.fires.some(fire => distance(player, fire) < 67) && player.bag.wood > 0;
  const canBuild = kind => Object.entries(RECIPES[kind]).every(([material, cost]) => player.bag[material] >= cost);
  const slots = [
    ['Eat berries', '+24 hunger', player.bag.berries],
    ['Campfire', '4 wood / 2 stone', canBuild('fire')],
    ['Lean-to', '6 wood / 3 stone', canBuild('shelter')],
    ['Fuel fire', '1 wood', fuel],
    ['Torch', torch ? Math.ceil(torch)+' s of protection' : TORCH_WOOD+' wood / '+TORCH_SECONDS+' seconds', torch || player.bag.wood >= TORCH_WOOD],
  ];
  for (const [index, [title, detail, available]] of slots.entries()) {
    const x = 22+index*249;
    plate(ctx, x, 636, 240, 64, available ? '#2f3027fa' : '#142125fa', available ? '#d1ac69' : '#78918e88');
    plate(ctx, x+12, 650, 34, 35, available ? '#e9b672' : '#33454a', '#ffffff20');
    text(ctx, String(index+1), x+29, 675, 22, available ? '#29221c' : PAPER, 'center');
    text(ctx, title, x+58, 663, 22);
    text(ctx, detail, x+58, 686, 15, available ? GOLD : MUTED);
    if (index === 4) materialIcon(ctx, 'torch', x+215, 665);
  }
}

export function drawHud(ctx, state, muted) {
  const { world, player } = state;
  plate(ctx, 22, 20, 286, 114);
  drawVital(ctx, 'HEALTH', player.health, 41, 48, '#ff8e82');
  drawVital(ctx, 'HUNGER', player.hunger, 41, 97, '#ffc571');

  plate(ctx, 436, 20, 408, 95);
  text(ctx, 'Emberfall Vale', 640, 63, 42, PAPER, 'center', 'Georgia', '700');
  text(ctx, 'SURVIVE TO THE THIRD DAWN', 640, 94, 18, GOLD, 'center');

  const atNight = world.phase === 'Night';
  const status = atNight ? world.wolves.length + ' wolves' + (world.rain > .2 ? ' / Rain' : ' / Clear')
    : world.phase === 'Dawn' ? world.survived + (world.survived === 1 ? ' night survived' : ' nights survived') : world.phase === 'Dusk' ? 'Wolves after dark' : 'Forage before dusk';
  plate(ctx, 978, 20, 280, 105);
  drawDial(ctx, 1018, 71, world.phase, world.time);
  text(ctx, world.phase.toUpperCase() + ' ' + world.night + ' / 3', 1055, 66, 28);
  text(ctx, status, 1055, 96, 19, world.rain > .2 ? '#b5d9fc' : GOLD);

  drawInventory(ctx, player);
  drawActions(ctx, world, player);
  const liveEvent = world.eventUntil > world.time;
  const message = liveEvent ? world.event : 'Hold click to gather or strike   /   P pause   /   M ' + (muted ? 'unmute' : 'mute');
  plate(ctx, 372, 591, 536, 34, '#142125f4');
  text(ctx, message, 640, 614, 17, liveEvent ? GOLD : PAPER, 'center');
}
