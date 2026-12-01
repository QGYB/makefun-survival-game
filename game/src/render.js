import { WIDTH, HEIGHT, FIRE_RADIUS, REACH, distance } from './config.js';
import { pickTarget } from './crafting.js';
import { glow, oval } from './art.js';
import { createLandscape, drawWeather } from './landscape.js';
import { drawObject } from './sprites.js';
import { drawHud, plate, text, GOLD, PAPER, MUTED } from './hud.js';
import { TORCH_RADIUS, torchTimeLeft } from './torch.js';

function drawNight(ctx, mask, world, player) {
  if (world.darkness < .01) return;
  const shadow = mask.getContext('2d');
  shadow.clearRect(0, 0, WIDTH, HEIGHT);
  const color = shadow.createLinearGradient(0, 189, 0, 490);
  color.addColorStop(0, '#121b3500');
  color.addColorStop(1, 'rgba(12,24,65,' + .76*world.darkness + ')');
  shadow.fillStyle = color;
  shadow.fillRect(0,0,WIDTH,HEIGHT);
  shadow.globalCompositeOperation = 'destination-out';
  const torch = torchTimeLeft(player, world);
  glow(shadow, player.x, player.y-18, torch ? 126 : 83, '#fff', torch ? .96 : .72, .78);
  for (const fire of world.fires) {
    if (fire.fuel > 0) glow(shadow, fire.x, fire.y-12, 216, '#fff', 1, .72);
  }
  shadow.globalCompositeOperation = 'source-over';
  ctx.drawImage(mask,0,0);
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  for (const fire of world.fires) {
    if (fire.fuel > 0) glow(ctx, fire.x, fire.y-10, 204, '#f48330', (.75+Math.sin(world.time*15)*.05)*world.darkness, .66);
  }
  glow(ctx, player.x+player.facing*24, player.y-28, torch ? 111 : 64, '#e89039', (torch ? .71 : .4)*world.darkness, .8);
  ctx.restore();
}

function drawEffects(ctx, world, player, pointer) {
  const target = pointer && pickTarget(world, pointer);
  if (target) {
    const close = distance(player, target) <= REACH;
    ctx.beginPath();
    ctx.ellipse(target.x, target.y+2, target.kind === 'wolf' ? 49 : 25, 11, 0, 0, Math.PI*2);
    ctx.strokeStyle = close ? '#ffdd91' : '#e4e0c0a0';
    ctx.lineWidth = 2;
    ctx.setLineDash(close ? [] : [4,5]);
    ctx.stroke();
    ctx.setLineDash([]);
    if (target.kind !== 'wolf' && world.time > (player.swing?.until ?? 0) && !world.effects.some(effect => distance(effect, target) < 63)) {
      const label = target.kind === 'wood' ? 'Chop pine' : target.kind === 'stone' ? 'Quarry stone' : 'Pick berries';
      const lift = target.kind === 'wood' ? 90 : 47;
      plate(ctx, target.x-70, target.y-lift, 140, 29, '#192b2bef');
      text(ctx, label, target.x, target.y-lift+21, 17, PAPER, 'center');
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
    plate(ctx, effect.x-87, y-24, 174, 32, '#1c2b28eb');
    text(ctx, effect.label, effect.x, y-2, 21, effect.color, 'center');
    ctx.restore();
  }
}

function drawCombatReadouts(ctx, world, player) {
  for (const wolf of world.wolves) {
    const x = wolf.x + wolf.facing*36;
    glow(ctx, x, wolf.y-27, 16, '#ff433d', .75);
    oval(ctx, x, wolf.y-27, 3.8, 2.4, '#ff7267');
    if (world.phase !== 'Night') continue;
    const y = wolf.y-56;
    plate(ctx, wolf.x-25, y-2, 50, 11, '#19232e');
    for (let pip = 0; pip < wolf.health; pip++) {
      ctx.fillStyle = '#ff8374';
      ctx.fillRect(wolf.x-19+pip*20, y+1, 18, 5);
    }
  }
  if (!torchTimeLeft(player, world)) return;
  ctx.beginPath();
  ctx.ellipse(player.x, player.y+1, TORCH_RADIUS, 35, 0, 0, 2*Math.PI);
  ctx.setLineDash([7,7]);
  ctx.strokeStyle = '#ffc87cba';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.setLineDash([]);
}

function drawCampStatus(ctx, world) {
  for (const fire of world.fires) {
    const covered = world.shelters.some(shelter => distance(shelter, fire) < FIRE_RADIUS);
    const label = !fire.fuel ? 'FIRE OUT' : covered ? 'COVERED FIRE' : 'CAMPFIRE';
    const y = fire.y + 20;
    plate(ctx, fire.x-69, y, 138, 38);
    text(ctx, label, fire.x, y+19, 15, PAPER, 'center');
    ctx.fillStyle = '#353e3e';
    ctx.fillRect(fire.x-52, y+26, 104, 5);
    ctx.fillStyle = fire.fuel > 8 ? GOLD : '#eb8b74';
    ctx.fillRect(fire.x-52, y+26, 104*fire.fuel/48, 5);
  }
  for (const shelter of world.shelters) {
    plate(ctx, shelter.x-43, shelter.y-28, 86, 26);
    text(ctx, 'LEAN-TO', shelter.x, shelter.y-9, 16, PAPER, 'center');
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
    text(ctx, 'Keys 1–5 use supplies  ·  P pauses  ·  M toggles sound', 640, 414, 15, MUTED, 'center');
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
      glow(ctx,fire.x,fire.y,FIRE_RADIUS,'#ffd482',.30,.5);
    }
    const objects = [
      ...world.nodes, ...world.wolves, ...world.fires.map(fire => ({ ...fire, kind: 'fire' })),
      ...world.shelters.map(shelter => ({ ...shelter, kind: 'shelter' })), player,
    ];
    objects.sort((a,b) => a.y-b.y);
    for (const object of objects) drawObject(ctx, object, world.time);
    drawNight(ctx, mask, world, player);
    drawWeather(ctx, world);
    drawCombatReadouts(ctx, world, player);
    drawCampStatus(ctx, world);
    drawEffects(ctx, world, player, pointer);
    drawHud(ctx, state, muted);
    if (state.screen !== 'play') drawMenu(ctx, state);
  };
}
