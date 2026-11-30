import { WIDTH, HEIGHT, CYCLE } from './config.js';
import { seededRandom } from './world.js';
import { shape, oval, line, glow } from './art.js';

const SKY = {
  Day: ['#447d86', '#f4ce92'], Dusk: ['#3f4b69', '#d98d70'],
  Night: ['#101a38', '#3e5675'], Dawn: ['#414a70', '#f0a384'],
};

function pineSilhouette(ctx, x, floor, height, width, color) {
  shape(ctx, color, [[x, floor-height], [x-width*.57, floor-height*.53], [x-width*.3, floor-height*.56],
    [x-width*.79, floor-height*.27], [x-width*.45, floor-height*.32], [x-width, floor],
    [x+width, floor], [x+width*.49, floor-height*.30], [x+width*.75, floor-height*.26],
    [x+width*.26, floor-height*.55], [x+width*.5, floor-height*.49]]);
}

function drawSky(ctx, world) {
  const [zenith, horizon] = SKY[world.phase];
  const fill = ctx.createLinearGradient(0, 0, 0, 270);
  fill.addColorStop(0, zenith);
  fill.addColorStop(1, horizon);
  ctx.fillStyle = fill;
  ctx.fillRect(0, 0, WIDTH, 300);
  const random = seededRandom(914);
  if (world.darkness > 0.1) {
    for (let i = 0; i < 96; i += 1) {
      oval(ctx, random() * WIDTH, 12 + random() * 204, 0.55 + random() * 1.12, 1, 'rgba(223,233,255,' + world.darkness * 0.73 + ')');
    }
  }
  const night = world.phase === 'Night';
  const x = night ? 909 : world.phase === 'Dawn' ? 391 : 941 - (world.time % CYCLE) * 1.2;
  const y = night ? 104 : world.phase === 'Dawn' ? 145 : 100;
  glow(ctx, x, y, night ? 118 : 151, night ? '#819aff' : '#ffca77', night ? 0.36 : 0.62, 0.81);
  oval(ctx, x, y, night ? 31 : 44, night ? 31 : 44, night ? '#dbe9f2' : '#fff1c1');
  if (night) {
    oval(ctx, x+13, y-7, 27, 27, '#263556');
    oval(ctx, x-19, y+5, 2, 3, '#aabdd1');
  }
  for (let i = 0; i < 12; i += 1) {
    const cx = random() * 1420 - 70 + Math.sin(world.time * .021 + i) * 34;
    const cy = 70 + random() * 126;
    const length = 35 + random() * 155;
    shape(ctx, night ? '#c1d4e21a' : '#fff0d23a', [
      [cx-length, cy+3], [cx-length*.41, cy-2], [cx-length*.08, cy-8], [cx+length*.26, cy-4], [cx+length, cy], [cx+length*.16, cy+5],
    ]);
  }
}

function drawRidgeline(ctx, random, base, amplitude, color, snow) {
  const peaks = [[-35, base]];
  for (let i = 0; i <= 26; i += 1) {
    const x = i * 51 - 25;
    const foot = base - Math.sin(i * 0.56) * amplitude * 0.22;
    const top = foot - random() * amplitude;
    peaks.push([x, top], [x + 27, (foot + top) / 2 + 12]);
    if (snow && top < base - amplitude * 0.6) {
      shape(ctx, snow, [[x, top], [x+27, (foot+top)/2+12], [x+6, top+8], [x+9, top+20]]);
    }
  }
  ctx.save();
  ctx.globalCompositeOperation = 'destination-over';
  shape(ctx, color, [...peaks, [1340, 325], [-35, 325]]);
  ctx.restore();
}

function drawHorizon(ctx, world) {
  const ridges = document.createElement('canvas');
  ridges.width = WIDTH;
  ridges.height = 325;
  const ridge = ridges.getContext('2d');
  const dark = world.phase === 'Night';
  const random = seededRandom(51568);
  drawRidgeline(ridge, random, 253, 71, dark ? '#1b3447' : '#577b78');
  drawRidgeline(ridge, random, 222, 102, dark ? '#263957' : '#808e84', dark ? '#72839e' : '#cbd0ab');
  drawRidgeline(ridge, random, 192, 117, dark ? '#33435e' : '#a8a79a', dark ? '#697692' : '#e9d6b2');
  ctx.drawImage(ridges, 0, 0);
  for (let layer = 0; layer < 3; layer += 1) {
    const palette = dark ? ['#294959', '#1c3848', '#183741'] : ['#749487', '#547b70', '#3b6559'];
    for (let i = -1; i < 61; i += 1) {
      const x = i * 22 + random() * 20;
      const bottom = 222 + layer * 17 + Math.sin(i * .32 + layer) * 10;
      pineSilhouette(ctx, x, bottom, 14 + random() * (29 + layer*18), 6 + random() * 9, palette[layer]);
    }
  }
}

function ribbon(ctx, shade, width, d) {
  ctx.strokeStyle = shade;
  ctx.lineWidth = width;
  ctx.stroke(new Path2D(d));
}

function bakeClearing(seed) {
  const canvas = document.createElement('canvas');
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  const ctx = canvas.getContext('2d');
  const random = seededRandom(seed + 2693);
  const ground = ctx.createLinearGradient(0, 225, 0, 720);
  ground.addColorStop(0, '#557c5e');
  ground.addColorStop(.55, '#739169');
  ground.addColorStop(1, '#3d6351');
  shape(ctx, ground, [[0,249],[121,236],[270,243],[351,228],[472,244],[621,233],[756,246],[971,229],[1280,247],[1280,720],[0,720]]);
  const creek = 'M 837 236 C 797 290 1135 269 1056 405 S 1120 558 1285 619';
  const path = 'M 490 229 C 568 339 420 342 583 416 S 712 525 567 720';
  for (let i = 0; i < 240; i += 1) {
    const x = random()*WIDTH;
    const y = 256 + random()*464;
    oval(ctx, x, y, 12+random()*76, 3+random()*25, i%2 ? '#b5ba7740' : '#274f4330');
  }
  ribbon(ctx, '#456b54', 85, creek);
  ribbon(ctx, '#69958a', 70, creek);
  ribbon(ctx, '#447c7a', 58, creek);
  ribbon(ctx, '#518f88', 43, creek);
  ribbon(ctx, '#79a67d', 2, 'M 855 246 C 869 276 1116 280 1061 369 S 1032 512 1148 561');
  ribbon(ctx, '#adb0876d', 70, path);
  ribbon(ctx, '#c1b58348', 46, path);
  ribbon(ctx, '#c4b58b64', 14, 'M 273 583 C 428 522 434 407 583 416 S 792 508 987 594');
  for (let i = 0; i < 4900; i += 1) {
    const x = random()*WIDTH;
    const y = 254 + random()*466;
    const scale = (y-220) / 500;
    const color = ['#274f4849','#dce4a664','#f4dba07d','#506d4abf','#92ae6985'][i%5];
    if (i % 6 === 0) {
      line(ctx, color, 1, [[x-2,y-5*scale],[x,y],[x+3,y-4*scale]]);
      if (i % 4 === 0) oval(ctx, x-2, y-6*scale, 1.6, 1.2, '#d4ce92');
    } else oval(ctx, x, y, .5 + random()*4*scale, .45+random()*scale, color);
  }
  return canvas;
}

export function createLandscape() {
  let seed;
  let clearing;
  const horizons = new Map();
  return function landscape(ctx, world) {
    if (seed !== world.seed) { seed = world.seed; clearing = bakeClearing(seed); }
    drawSky(ctx, world);
    const palette = world.phase === 'Night' ? 'night' : 'day';
    if (!horizons.has(palette)) {
      const layer = document.createElement('canvas');
      layer.width = WIDTH;
      layer.height = 325;
      drawHorizon(layer.getContext('2d'), world);
      horizons.set(palette, layer);
    }
    ctx.drawImage(horizons.get(palette), 0, 0);
    ctx.drawImage(clearing, 0, 0);
    glow(ctx, 647, 377, 477, '#f2daa4', .20 * (1-world.darkness*.9), .5);
  };
}

export function drawWeather(ctx, world) {
  const random = seededRandom(875);
  for (let i = 0; i < 18; i += 1) {
    const x = (random()*1600 + world.time * (8 + i%3)) % 1600 - 160;
    const y = 217 + random()*396;
    glow(ctx, x, y, 96 + random()*135, '#cadae9',
      world.phase === 'Dawn' ? .17 : .035 + world.rain*.05, .10);
  }
  if (world.rain < .06) return;
  ctx.beginPath();
  for (let i = 0; i < 185; i += 1) {
    const x = (random()*1400 + 1400 - (world.time * (187 + (i%5)*16)) % 1400) % 1400;
    const y = (random()*HEIGHT + world.time * (311 + (i%4)*47)) % HEIGHT;
    ctx.moveTo(x, y);
    ctx.lineTo(x-7, y+16);
  }
  ctx.strokeStyle = 'rgba(171,209,245,' + (.32*world.rain) + ')';
  ctx.lineWidth = 1;
  ctx.stroke();
}
