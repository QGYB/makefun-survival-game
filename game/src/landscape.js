import { WIDTH, HEIGHT, randomStream } from './config.js';
import { ellipse, glow, gradient, polygon, stroke } from './art.js';

const skies = {
  day: ['#537a85', '#91b5a7', '#f8dca3'],
  dusk: ['#474b66', '#be736b', '#ffc37b'],
  night: ['#151c3b', '#33486b', '#718299'],
  dawn: ['#536988', '#a98991', '#ffca91'],
};

function ridge(ctx, random, peaks, color, snow) {
  const edge = [];
  for (let index = 0; index < peaks.length - 1; index++) {
    const [x1, y1] = peaks[index];
    const [x2, y2] = peaks[index + 1];
    for (let i = 0; i < 8; i++) {
      const ratio = i / 8;
      edge.push([x1 + (x2 - x1) * ratio, y1 + (y2 - y1) * ratio + (i ? (random() - .5) * 11 : 0)]);
    }
  }
  edge.push(peaks.at(-1));
  polygon(ctx, color, [...edge, [1280, 328], [0, 328]]);
  for (let i = 1; i < peaks.length - 1; i += 2) {
    const [x, y] = peaks[i];
    polygon(ctx, snow, [[x - 46, y + 43], [x, y], [x + 51, y + 38],
      [x + 22, y + 26], [x + 29, y + 47], [x + 8, y + 39], [x + 2, y + 59],
      [x - 13, y + 31], [x - 29, y + 49]]);
    for (let j = 0; j < 14; j++) {
      const sx = x + (random() - .53) * 135;
      const sy = y + 40 + random() * 102;
      stroke(ctx, '#dcedd51b', 1, [[sx, sy], [sx + 10, sy + 7], [sx + 15, sy + 18]]);
    }
  }
}

function distantPine(ctx, x, y, height, fill) {
  const w = height * .23;
  polygon(ctx, fill, [[x, y - height], [x + w * .55, y - height * .64],
    [x + w * .37, y - height * .64], [x + w * .83, y - height * .29],
    [x + w * .6, y - height * .33], [x + w, y], [x - w, y],
    [x - w * .59, y - height * .34], [x - w * .79, y - height * .31],
    [x - w * .37, y - height * .64], [x - w * .58, y - height * .63]]);
}

function river(ctx) {
  const path = new Path2D('M 815 278 C 726 304 1335 302 1160 414 S 1074 490 1288 614');
  for (const [color, width] of [['#a1a486', 76], ['#456555', 68], ['#658a83', 56], ['#8ab0a1', 37], ['#78a098', 25]]) {
    ctx.lineWidth = width;
    ctx.strokeStyle = color;
    ctx.stroke(path);
  }
  ctx.strokeStyle = '#c0cbb17a';
  ctx.lineWidth = 2;
  ctx.stroke(new Path2D('M 874 290 C 939 312 1271 323 1190 380 S 1043 441 1117 496 M 1163 537 Q 1212 568 1272 598'));
}

function bakeGround(seed) {
  const canvas = document.createElement('canvas');
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  const ctx = canvas.getContext('2d');
  const random = randomStream(seed + 16);
  polygon(ctx, gradient(ctx, 270, 655, ['#6d8872', '#94a16d', '#638367', '#3d6656']),
    [[0, 290], [92, 274], [204, 287], [346, 278], [490, 287], [632, 276],
      [791, 281], [949, 275], [1137, 281], [1280, 274], [1280, 720], [0, 720]]);
  for (let i = 0; i < 330; i++) {
    const x = random() * WIDTH;
    const y = 288 + random() * 380;
    ellipse(ctx, ['#c9be8237', '#345b4325', '#c0ca8c32', '#e1bd742d'][i % 4], x, y,
      15 + random() * 70, 2 + random() * 15, -.04);
  }
  const path = new Path2D('M 452 278 C 559 301 476 351 558 394 S 702 448 663 494 S 544 571 647 667');
  for (const [width, color] of [[65, '#92896368'], [48, '#d1b9868d'], [24, '#e0c28c45']]) {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.stroke(path);
  }
  for (let i = 0; i < 3200; i++) {
    const x = random() * WIDTH;
    const y = 285 + random() * 365;
    const scale = (y - 210) / 390;
    const palette = ['#2e564874', '#547e528c', '#e7db8c96', '#b4b9788e', '#d6a97175'];
    if (i % 5 === 0) {
      stroke(ctx, palette[i % 5], 1, [[x - 4 * scale, y - 5 * scale], [x, y], [x + 2 * scale, y - 7 * scale]]);
    } else {
      ellipse(ctx, palette[i % 5], x, y, .45 + random() * 3.6 * scale, .55 + random() * 1.3);
    }
  }
  river(ctx);
  for (let i = 0; i < 30; i++) {
    const x = random() * WIDTH;
    const y = 601 + random() * 36;
    const color = i % 3 ? '#365847' : '#a4b076';
    const length = 9 + random() * 27;
    for (let j = -2; j <= 2; j++) {
      stroke(ctx, color, 1.4, [[x + j * 2, y], [x + j * 5, y - length * .63], [x + j * 8, y - length]]);
    }
  }
  return canvas;
}

function bakeHorizon(mode, seed) {
  const canvas = document.createElement('canvas');
  canvas.width = WIDTH;
  canvas.height = 330;
  const ctx = canvas.getContext('2d');
  const random = randomStream(seed + 274);
  const night = mode === 'night';
  const dawn = mode === 'dawn';
  ctx.fillStyle = gradient(ctx, 0, 308, skies[mode]);
  ctx.fillRect(0, 0, WIDTH, 330);
  if (night) {
    for (let i = 0; i < 110; i++) {
      const p = .45 + random() * 1.2;
      ellipse(ctx, '#e1e6ec75', random() * WIDTH, 50 + random() * 143, p, p * .73);
    }
  }
  const sun = dawn ? { x: 335, y: 194 } : night ? { x: 986, y: 125 } : { x: 884, y: 145 };
  glow(ctx, night ? '#bfe1ff' : '#ffda8d', sun.x, sun.y, 180, night ? .29 : .68);
  ellipse(ctx, night ? '#d8e7f5' : '#ffebbb', sun.x, sun.y, dawn ? 33 : 27, dawn ? 33 : 27);
  if (night) {
    for (let i = 0; i < 11; i++) {
      ellipse(ctx, '#36456277', 1010 + Math.cos(i * 2.6) * 115, 136 + i * 4, 68, 5 + i % 5);
    }
  }
  for (let i = 0; i < 59; i++) {
    ellipse(ctx, night ? '#9fb6d00f' : '#ffedc62a', random() * WIDTH, 94 + random() * 156,
      15 + random() * 165, 1 + random() * 5);
  }
  ridge(ctx, random, [[0, 211], [128, 161], [234, 218], [350, 116], [434, 178], [535, 125],
    [630, 214], [739, 141], [884, 226], [1058, 153], [1175, 187], [1241, 136], [1280, 172]],
  night ? '#4a5e7b' : '#839b9d', night ? '#859ab1' : '#e0ded0');
  ridge(ctx, random, [[0, 187], [76, 156], [176, 244], [272, 201], [456, 262], [612, 196],
    [707, 248], [788, 212], [909, 245], [1050, 187], [1132, 227], [1221, 178], [1280, 206]],
  night ? '#374c68' : '#688a86', night ? '#5b7291' : '#9cafa4');
  for (let layer = 0; layer < 3; layer++) {
    const colors = night ? ['#334e66', '#294758', '#254148'] : ['#708f86', '#557c6e', '#466d60'];
    glow(ctx, night ? '#849fba' : '#dde1ae', 650, 265 + layer * 9, 670, .18, .12);
    for (let x = -20; x < WIDTH + 30; x += 12) {
      const bottom = 263 + layer * 10 + Math.sin(x * .008 + layer * .45) * 12;
      const height = 15 + random() * (20 + layer * 9) + Math.abs(x - 640) * .033;
      distantPine(ctx, x + random() * 12, bottom, height, colors[layer]);
    }
  }
  return canvas;
}

export function createLandscape(seed) {
  const ground = bakeGround(seed);
  const horizons = {};
  return (ctx, world) => {
    const mode = world.phase.toLowerCase();
    horizons[mode] ??= bakeHorizon(mode, seed);
    ctx.drawImage(horizons[mode], 0, 0);
    ctx.drawImage(ground, 0, 0);
  };
}
