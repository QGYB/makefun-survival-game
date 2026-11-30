import { WIDTH, HEIGHT, CYCLE, FIRE_RADIUS, REACH, distance } from './config.js';
import { pickTarget } from './crafting.js';
import { glow, line, oval, shape } from './art.js';
import { createLandscape, drawWeather } from './landscape.js';
import { drawObject } from './sprites.js';

const GOLD = '#efbe78';
const PAPER = '#fff2d7';
const MUTED = '#bcc8b7';

function text(ctx, content, x, y, size = 16, color = PAPER, align = 'left', family = 'system-ui', weight = '600') {
  ctx.fillStyle = color;
  ctx.font = weight + ' ' + size + 'px ' + family;
  ctx.textAlign = align;
  ctx.fillText(content, x, y);
}

function plate(ctx, x, y, w, h, fill = '#16272bf0', edge = '#c3aa6c60') {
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

function stat(ctx, title, number, x, y, color) {
  text(ctx, title, x, y, 15, PAPER);
  text(ctx, String(Math.ceil(number)), x+192, y, 15, color, 'right');
  ctx.fillStyle = '#ffffff23';
  ctx.fillRect(x,y+8,192,6);
  ctx.fillStyle = color;
  ctx.fillRect(x,y+8,192*number/100,6);
  for (let i = 1; i < 10; i += 1) {
    ctx.fillStyle = '#17272b72';
    ctx.fillRect(x+i*19.2,y+8,1.4,6);
  }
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

function drawInventory(ctx, player) {
  plate(ctx, 27, 627, 360, 72);
  text(ctx, 'PACK', 41, 650, 12, GOLD);
  const kinds = ['wood', 'stone', 'berries'];
  for (let i = 0; i < kinds.length; i += 1) {
    const kind = kinds[i];
    const x = 81+i*99;
    plate(ctx, x, 638, 91, 49, '#26383af2', '#b6a16b40');
    materialIcon(ctx, kind, x+20, 661);
    text(ctx, String(player.bag[kind]), x+42, 660, 18, PAPER);
    text(ctx, kind.toUpperCase(), x+42, 676, 10, MUTED);
  }
}

function drawActions(ctx, world, player) {
  const fuel = world.fires.some(fire => distance(player, fire) < 67) && player.bag.wood > 0;
  const slots = [
    ['Eat', '+24 hunger', player.bag.berries],
    ['Campfire', '4 wood · 2 stone', player.bag.wood >= 4 && player.bag.stone >= 2],
    ['Lean-to', '6 wood · 3 stone', player.bag.wood >= 6 && player.bag.stone >= 3],
    ['Fuel fire', '1 wood', fuel],
  ];
  plate(ctx, 444, 627, 809, 72);
  for (let i = 0; i < slots.length; i += 1) {
    const [title, detail, available] = slots[i];
    const x = 459 + i*196;
    plate(ctx, x, 640, 33, 33, available ? '#514435' : '#2a373d', available ? '#b48954' : '#7a8d7840');
    text(ctx, String(i+1), x+16, 663, 17, available ? GOLD : MUTED, 'center');
    text(ctx, title, x+43, 656, 16, PAPER);
    text(ctx, detail, x+43, 676, 12, MUTED);
  }
}

function drawHud(ctx, state, muted) {
  const { world, player } = state;
  plate(ctx, 27, 23, 229, 104);
  stat(ctx, 'HEALTH', player.health, 45, 51, '#e88d7e');
  stat(ctx, 'HUNGER', player.hunger, 45, 92, '#efbb73');

  plate(ctx, 476, 21, 328, 99);
  text(ctx, 'EMBERFALL VALE', 640, 57, 29, PAPER, 'center', 'Georgia');
  line(ctx, '#aa8d5d', 1, [[504,68],[776,68]]);
  text(ctx, 'REACH THE THIRD DAWN', 640, 93, 12, GOLD, 'center');
  for (let i = 0; i < 3; i += 1) {
    const x = 624 + i*16;
    shape(ctx, i < world.survived ? GOLD : '#82927b70', [[x,101],[x+3,105],[x,109],[x-3,105]]);
  }

  plate(ctx, 1020, 23, 233, 79);
  drawDial(ctx, 1059, 62, world.phase, world.time);
  text(ctx, world.phase.toUpperCase() + '  /  ' + String(world.night).padStart(2, '0'), 1099, 57, 18, PAPER);
  const condition = world.phase === 'Night' ? world.wolves.length + ' wolves' + (world.rain > .2 ? ' · Rain' : '')
    : world.phase === 'Dawn' ? 'Mist in the valley'
    : world.phase === 'Dusk' ? 'Wolves after dark' : 'WASD / arrows · Move';
  text(ctx, condition, 1099, 77, 12, MUTED);

  drawInventory(ctx, player);
  drawActions(ctx, world, player);
  const message = world.eventUntil > world.time ? world.event : 'Click to gather or strike  ·  P pause  ·  M ' + (muted ? 'unmute' : 'mute');
  const liveEvent = world.eventUntil > world.time;
  plate(ctx, 464, 583, 352, 31, liveEvent ? '#213137f7' : '#13282bd9');
  text(ctx, message, 640, 603, 13, liveEvent ? GOLD : PAPER, 'center');
}

function drawNight(ctx, mask, world, player) {
  if (world.darkness < .01) return;
  const shadow = mask.getContext('2d');
  shadow.clearRect(0, 0, WIDTH, HEIGHT);
  const color = shadow.createLinearGradient(0, 189, 0, 490);
  color.addColorStop(0, '#121b3500');
  color.addColorStop(1, 'rgba(11,24,52,' + .66*world.darkness + ')');
  shadow.fillStyle = color;
  shadow.fillRect(0,0,WIDTH,HEIGHT);
  shadow.globalCompositeOperation = 'destination-out';
  glow(shadow, player.x, player.y-14, 83, '#fff', .68, .78);
  for (const fire of world.fires) {
    if (fire.fuel > 0) glow(shadow, fire.x, fire.y-12, 205, '#fff', .99, .68);
  }
  shadow.globalCompositeOperation = 'source-over';
  ctx.drawImage(mask,0,0);
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  for (const fire of world.fires) {
    if (fire.fuel > 0) glow(ctx, fire.x, fire.y-10, 178, '#c26424', (.54+Math.sin(world.time*15)*.05)*world.darkness, .66);
  }
  glow(ctx, player.x+player.facing*20, player.y-15, 64, '#be7c35', .36*world.darkness, .8);
  ctx.restore();
}

function drawEffects(ctx, world, player, pointer) {
  const target = pointer && pickTarget(world, pointer);
  if (target) {
    const close = distance(player, target) <= REACH;
    ctx.beginPath();
    ctx.ellipse(target.x, target.y+2, target.kind === 'wolf' ? 34 : 25, 11, 0, 0, Math.PI*2);
    ctx.strokeStyle = close ? '#ffdd91' : '#e4e0c0a0';
    ctx.lineWidth = 2;
    ctx.setLineDash(close ? [] : [4,5]);
    ctx.stroke();
    ctx.setLineDash([]);
    if (target.kind !== 'wolf' && world.time > (player.swing?.until ?? 0) && !world.effects.some(effect => distance(effect, target) < 63)) {
      const label = target.kind === 'wood' ? 'Chop pine' : target.kind === 'stone' ? 'Quarry stone' : 'Pick berries';
      const lift = target.kind === 'wood' ? 90 : 47;
      plate(ctx, target.x-54, target.y-lift, 108, 24, '#192b2bef');
      text(ctx, label, target.x, target.y-lift+17, 13, PAPER, 'center');
    }
  }
  if (player.swing && player.swing.until > world.time) {
    const { x, y, until } = player.swing;
    ctx.beginPath();
    ctx.ellipse(x,y,23,15,-.66,Math.PI*1.06,Math.PI*1.95);
    ctx.strokeStyle = 'rgba(255,223,144,' + (until-world.time)/.24 + ')';
    ctx.lineWidth = 3;
    ctx.stroke();
  }
  for (const effect of world.effects) {
    const age = world.time - effect.born;
    ctx.save();
    ctx.globalAlpha = Math.min(1, (1.45-age)*2.7);
    const y = effect.y - age*22;
    for (let i = 0; i < 7; i += 1) {
      const x = effect.x + Math.cos(i*2.36)*(8 + age*32);
      const py = effect.y + 10 + Math.sin(i*2.36)*(7 + age*15);
      oval(ctx,x,py,2,1.65,effect.color);
    }
    plate(ctx, effect.x-65, y-21, 130, 26, '#1c2b28eb');
    text(ctx, effect.label, effect.x, y-3, 16, effect.color, 'center');
    ctx.restore();
  }
}

function drawFuel(ctx, world, player) {
  for (const fire of world.fires) {
    if (distance(fire, player) >= 67 && fire.fuel > 8) continue;
    const y = fire.y + 17;
    plate(ctx, fire.x - 29, y, 58, 10, '#172629ee');
    ctx.fillStyle = fire.fuel > 8 ? GOLD : '#eb8b74';
    ctx.fillRect(fire.x - 24, y + 4, 48 * fire.fuel / 48, 2);
    if (!fire.fuel) text(ctx, 'Fire out', fire.x, y + 23, 12, PAPER, 'center');
  }
}

function drawMenu(ctx, state) {
  ctx.fillStyle = '#101a25a0';
  ctx.fillRect(0,0,WIDTH,HEIGHT);
  plate(ctx, 330, 223, 620, 278, '#1a292df8', '#c69e68');
  const heading = { start: 'Emberfall Vale', pause: 'The vale waits', lost: 'The lantern went out', won: 'The third dawn' };
  const subtitle = {
    start: 'Forage by day. Keep the pack beyond the firelight.',
    pause: 'Your fire and supplies are safe while paused.',
    lost: 'You reached ' + state.world.survived + ' of 3 dawns.',
    won: 'You survived the vale and gathered ' + state.player.gathered + ' supplies.',
  };
  text(ctx, heading[state.screen], 640, 307, 52, PAPER, 'center', 'Georgia');
  text(ctx, subtitle[state.screen], 640, 350, 19, MUTED, 'center');
  if (state.screen === 'start') {
    text(ctx, 'WASD / arrows to move  ·  Hold click to gather or strike', 640, 390, 16, PAPER, 'center');
    text(ctx, 'Keys 1–4 use supplies  ·  P pauses  ·  M toggles sound', 640, 414, 15, MUTED, 'center');
  }
  plate(ctx, 501, 435, 278, 42, '#675038', '#c49a62');
  text(ctx, { start: 'SPACE / CLICK TO SET OUT', pause: 'SPACE / P TO RESUME', lost: 'SPACE / CLICK TO RETRY', won: 'SPACE / CLICK TO PLAY AGAIN' }[state.screen],
    640, 463, 15, PAPER, 'center');
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d', { alpha: false });
  const landscape = createLandscape();
  const mask = document.createElement('canvas');
  mask.width = WIDTH;
  mask.height = HEIGHT;
  return (state, pointer, muted) => {
    const { world, player } = state;
    landscape(ctx, world);
    for (const fire of world.fires) {
      if (!fire.fuel) continue;
      ctx.beginPath();
      ctx.ellipse(fire.x, fire.y, FIRE_RADIUS, 53, 0, 0, Math.PI*2);
      ctx.strokeStyle = '#ebc28d55';
      ctx.setLineDash([3,8]);
      ctx.lineWidth = 1.4;
      ctx.stroke();
      ctx.setLineDash([]);
      glow(ctx,fire.x,fire.y,FIRE_RADIUS,'#ffd482',.22,.5);
    }
    const objects = [
      ...world.nodes, ...world.wolves, ...world.fires.map(fire => ({ ...fire, kind: 'fire' })),
      ...world.shelters.map(shelter => ({ ...shelter, kind: 'shelter' })), player,
    ];
    objects.sort((a,b) => a.y-b.y);
    for (const object of objects) drawObject(ctx, object, world.time);
    drawNight(ctx, mask, world, player);
    drawWeather(ctx, world);
    for (const wolf of world.wolves) {
      const x = wolf.x + wolf.facing*28;
      glow(ctx, x,wolf.y-22,10,'#ffb463',.32);
      oval(ctx,x,wolf.y-22,2,1.3,'#ffd292');
    }
    drawEffects(ctx, world, player, pointer);
    drawFuel(ctx, world, player);
    drawHud(ctx, state, muted);
    if (state.screen !== 'play') drawMenu(ctx, state);
  };
}
