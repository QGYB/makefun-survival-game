import { ellipse, polygon, stroke } from './art.js';
import { randomStream } from './config.js';

export function shadow(ctx, width, height) {
  ellipse(ctx, '#18282b38', 7, 3, width, height);
  ellipse(ctx, '#202b2b38', 0, 0, width * .83, height * .75);
}

export function pine(ctx, node) {
  const random = randomStream(431 + node.id * 59);
  const scale = .78 + node.style * .43;
  ctx.scale(scale, scale);
  shadow(ctx, 52, 11);
  polygon(ctx, '#67483d', [[-10, 0], [-5, node.stock ? -97 : -21], [6, node.stock ? -98 : -22], [10, 3], [0, 7]], '#3f4140', 1.4);
  stroke(ctx, '#b18b61', 2, [[-6, 3], [-3, -14], [0, node.stock ? -69 : -19]]);
  if (!node.stock) {
    ellipse(ctx, '#d0a773', 0, -22, 7, 3);
    return;
  }
  for (let i = 0; i < 5; i++) {
    const x = (2 - i) * (node.style - .25) * 5;
    const y = -121 + i * 19;
    const w = 20 + i * 9;
    polygon(ctx, ['#648a6a', '#527f65', '#45755d', '#3f6b54', '#3b604e'][i],
      [[x, y - 32], [x + w * .51, y - 5], [x + w, y + 15], [x + w * .62, y + 10],
        [x + w * .71, y + 19], [x + w * .16, y + 13], [x + w * .08, y + 21],
        [x - w * .32, y + 19], [x - w * .64, y + 15], [x - w, y + 17], [x - w * .45, y - 6]],
      '#294d45', 1.2);
    polygon(ctx, '#b3a36a26', [[x, y - 30], [x - w * .39, y - 4], [x - w * .87, y + 13], [x - 2, y + 6], [x + 3, y - 16]]);
    for (let j = 0; j < 19; j++) {
      const dy = random() * 30 - 13;
      const dx = (random() - .54) * w * (dy + 25) / 28;
      stroke(ctx, j % 3 ? '#afad6c65' : '#284b465c', .9,
        [[x + dx, y + dy], [x + dx + Math.sign(dx) * (2 + random() * 6), y + dy + 3]]);
    }
  }
}

export function rock(ctx, node) {
  shadow(ctx, 27, 8);
  if (!node.stock) ctx.scale(.58, .58);
  polygon(ctx, '#7d9892', [[-25, -2], [-24, -12], [-12, -30], [8, -32], [25, -22], [30, -5],
    [15, 2], [-6, 6]], '#405b52', 1.7);
  polygon(ctx, '#bdc6a9', [[-24, -12], [-12, -30], [8, -32], [25, -22], [13, -17], [-6, -16], [-11, -7]]);
  polygon(ctx, '#576f66', [[13, -17], [25, -22], [30, -5], [15, 2], [2, 1]]);
  stroke(ctx, '#e0d4af', 1.1, [[-18, -19], [-10, -27], [8, -29], [18, -24]]);
  stroke(ctx, '#5a7064', 1.2, [[-10, -14], [-4, -10], [-8, -5], [0, -2]]);
  for (let i = 0; i < 5; i++) ellipse(ctx, '#a9a875', -20 + i * 7, -4 + i % 2 * 3, 3, 1.4);
}

export function shrub(ctx, node) {
  const herb = node.kind === 'herbs';
  const random = randomStream(node.id * 61 + 59);
  shadow(ctx, herb ? 26 : 30, 9);
  const colors = herb ? ['#47745d', '#7e9e70', '#8db17d'] : ['#365c49', '#568357', '#8a9a58'];
  for (let i = 0; i < 22; i++) {
    const x = (random() - .5) * 61;
    const y = -4 - Math.sqrt(1 - Math.abs(x) / 38) * random() * 33;
    stroke(ctx, colors[0], herb ? 1.1 : 1.9, [[x * .29, 1], [x * .72, y + 3], [x, y]]);
    ellipse(ctx, colors[i % 3], x, y + 3, herb ? 5 : 7, herb ? 2.7 : 4.1, x * -.018);
    if (!node.stock || i % 3) continue;
    if (herb) {
      for (let petal = 0; petal < 5; petal++) {
        const turn = petal * Math.PI * .4;
        ellipse(ctx, '#f1f9d1', x + Math.cos(turn) * 3.4, y - 4 + Math.sin(turn) * 3.4, 3.8, 2.6, turn);
      }
      ellipse(ctx, '#e2bc71', x, y - 4, 2.1, 2.1);
    } else {
      ellipse(ctx, '#9c3a50', x, y, 4.6, 4);
      ellipse(ctx, '#ed8875', x - 1, y - 1.4, 2.2, 1.7);
    }
  }
}
