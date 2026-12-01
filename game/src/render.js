import { ellipse, glow, gradient, stroke } from './art.js';
import { brambleBoar, traveler, wolf } from './actor-art.js';
import { campfire, leanTo, snare } from './camp-art.js';
import { FIRE_RADIUS, HEIGHT, REACH, WIDTH, distance } from './config.js';
import { selectTarget, supplies } from './forage.js';
import { drawHud, drawMenu, letter, panel } from './hud.js';
import { createLandscape } from './landscape.js';
import { pine, rock, shrub } from './resource-art.js';
import { drawWeather } from './weather.js';

const sprites = {
  wood: pine, stone: rock, herbs: shrub, berries: shrub, fire: campfire,
  shelter: leanTo, trap: snare, walker: traveler, wolf, boar: brambleBoar,
};

function dottedRing(ctx, x, y, a, b, color) {
  ctx.beginPath();
  ctx.ellipse(x, y, a, b, 0, 0, Math.PI * 2);
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.5;
  ctx.setLineDash([5, 6]);
  ctx.stroke();
  ctx.setLineDash([]);
}

function nightLighting(ctx, world, player, mask) {
  const dark = world.darkness * (1 - world.flash * .53);
  if (dark < .01) return;
  const shade = mask.getContext('2d');
  shade.clearRect(0, 0, WIDTH, HEIGHT);
  shade.fillStyle = gradient(shade, 183, 470, ['#222b4e00', 'rgba(27,34,70,' + dark * .84 + ')']);
  shade.fillRect(0, 0, WIDTH, HEIGHT);
  shade.globalCompositeOperation = 'destination-out';
  const lit = player.torchUntil > world.time;
  glow(shade, '#ffffff', player.x, player.y - 27, lit ? 164 : 84, lit ? .98 : .59, .83);
  for (const fire of world.fires) {
    if (fire.fuel > 0) glow(shade, '#ffffff', fire.x, fire.y - 27, 265, .98, .82);
  }
  shade.globalCompositeOperation = 'source-over';
  ctx.drawImage(mask, 0, 0);
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  for (const fire of world.fires) {
    if (fire.fuel > 0) glow(ctx, '#f4883b', fire.x, fire.y - 24, 203, dark * .59, .67);
  }
  if (lit) glow(ctx, '#f5a15b', player.x + player.facing * 34, player.y - 49, 121, dark * .55, .83);
  ctx.restore();
}

function tag(ctx, label, x, y, color = '#ffedc7') {
  const w = label.length * 8 + 16;
  panel(ctx, x - w / 2, y - 19, w, 25, '#223233eF', '#867553');
  letter(ctx, label, x, y - 2, 13, color, 'center');
}

function campReadouts(ctx, world) {
  for (const site of world.shelters) tag(ctx, 'LEAN-TO', site.x, site.y + 26);
  for (const trap of world.traps) {
    tag(ctx, trap.snapped ? 'SNARE SPENT' : 'SNARE SET', trap.x, trap.y + 25, trap.snapped ? '#dbc9ab' : '#ffdb9d');
  }
  for (const fire of world.fires) {
    const covered = world.shelters.some(site => distance(site, fire) < FIRE_RADIUS);
    const label = !fire.fuel ? 'FIRE OUT' : covered ? 'COVERED FIRE' : 'CAMPFIRE';
    const readoutX = fire.x + 18;
    tag(ctx, label, readoutX, fire.y + 24);
    ctx.fillStyle = '#4a493e';
    ctx.fillRect(readoutX - 39, fire.y + 26, 78, 3);
    ctx.fillStyle = fire.fuel < 12 ? '#e88d78' : '#e8b971';
    ctx.fillRect(readoutX - 39, fire.y + 26, 78 * fire.fuel / 48, 3);
  }
}

function threatReadouts(ctx, world) {
  for (const enemy of [...world.boars, ...world.wolves]) {
    if (enemy.health <= 0) continue;
    const boar = enemy.kind === 'boar';
    if (world.phase === 'Night') {
      const top = enemy.y - (boar ? 72 : 57);
      if (boar) letter(ctx, enemy.heldUntil > world.time ? 'SNARED' : 'BRAMBLE BOAR', enemy.x, top - 5, 13, '#ffbd8d', 'center');
      for (let n = 0; n < enemy.maxHealth; n++) {
        ctx.fillStyle = n < enemy.health ? (boar ? '#f3a373' : '#e69b93') : '#293446';
        ctx.fillRect(enemy.x + (n - enemy.maxHealth / 2) * 12, top, 9, 4);
      }
    }
    if (!boar) {
      glow(ctx, '#ff6e5e', enemy.x + enemy.facing * 36, enemy.y - 30, 11, .55);
      ellipse(ctx, '#ff8e78', enemy.x + enemy.facing * 36, enemy.y - 30, 2.5, 1.35);
    }
  }
}

function chargeLanes(ctx, world) {
  for (const boar of world.boars) {
    if (boar.mode !== 'windup' && boar.mode !== 'charge') continue;
    const length = boar.mode === 'windup' ? 276 : Math.max(0, (boar.until - world.time) * 317);
    const end = [boar.x + boar.dx * length, boar.y + boar.dy * length];
    ctx.setLineDash([10, 8]);
    stroke(ctx, '#ffad777d', 12, [[boar.x, boar.y], end]);
    stroke(ctx, '#fff0b9c9', 2.3, [[boar.x, boar.y], end]);
    ctx.setLineDash([]);
  }
}

function drawInteractions(ctx, world, player, pointer) {
  const target = pointer && selectTarget(world, pointer);
  if (target) {
    const close = distance(player, target) <= REACH;
    dottedRing(ctx, target.x, target.y + 2, 35, 12, close ? '#ffd68b' : '#c8d1ac');
    if (!world.effects.some(effect => Math.abs(effect.x - target.x) < 38)) {
      tag(ctx, close ? supplies[target.kind]?.label ?? 'STRIKE' : 'MOVE CLOSER',
        target.x, target.y + 33);
    }
  }
  if (player.swing?.until > world.time) {
    const swing = player.swing;
    ctx.beginPath();
    ctx.ellipse(swing.x, swing.y, 25, 15, -.6, Math.PI, Math.PI * 1.85);
    ctx.strokeStyle = '#ffe0a0';
    ctx.lineWidth = 3.5;
    ctx.stroke();
  }
  for (const effect of world.effects) {
    const age = world.time - effect.since;
    ctx.save();
    ctx.globalAlpha = Math.min(1, (1.35 - age) * 3);
    for (let i = 0; i < 9; i++) {
      const angle = i * 2.4;
      const x = effect.x + Math.cos(angle) * (10 + age * 58);
      const y = effect.y + 13 + Math.sin(angle) * (7 + age * 30);
      stroke(ctx, effect.color, 2, [[x, y], [x + Math.cos(angle) * 3.5, y + Math.sin(angle) * 3.8]]);
    }
    if (effect.label) {
      letter(ctx, effect.label, effect.x + 1, effect.y - age * 22 + 2, 20, '#233438', 'center');
      letter(ctx, effect.label, effect.x, effect.y - age * 22, 20, effect.color, 'center');
    }
    ctx.restore();
  }
}

export function createRenderer(canvas, seed) {
  const ctx = canvas.getContext('2d', { alpha: false });
  const landscape = createLandscape(seed);
  const mask = document.createElement('canvas');
  mask.width = WIDTH;
  mask.height = HEIGHT;
  return (state, input) => {
    const { world, player } = state;
    landscape(ctx, world);
    for (const fire of world.fires) {
      if (!fire.fuel) continue;
      glow(ctx, '#ffc47f', fire.x, fire.y, FIRE_RADIUS + 18, .36, .38);
      dottedRing(ctx, fire.x, fire.y, FIRE_RADIUS, 48, '#ffdc9f7c');
    }
    chargeLanes(ctx, world);
    const objects = [
      ...world.nodes, ...world.fires, ...world.shelters, ...world.traps,
      ...world.boars, ...world.wolves, player,
    ].sort((a, b) => a.y - b.y);
    for (const object of objects) {
      if (object.health <= 0 && object !== player) continue;
      ctx.save();
      ctx.translate(object.x, object.y);
      sprites[object.kind](ctx, object, world.time);
      ctx.restore();
    }
    nightLighting(ctx, world, player, mask);
    drawWeather(ctx, world);
    threatReadouts(ctx, world);
    campReadouts(ctx, world);
    drawInteractions(ctx, world, player, input.pointer);
    drawHud(ctx, state, input);
    drawMenu(ctx, state);
  };
}
