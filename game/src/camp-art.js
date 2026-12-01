import { ellipse, glow, polygon, stroke } from './art.js';
import { shadow } from './resource-art.js';

export function campfire(ctx, fire, time) {
  shadow(ctx, 37, 13);
  for (let i = 0; i < 11; i++) {
    const angle = i * Math.PI * 2 / 11;
    const x = Math.cos(angle) * 29;
    const y = Math.sin(angle) * 10;
    ellipse(ctx, '#4b5350', x, y, 8, 5.5);
    ellipse(ctx, '#9d9b7d', x - 2, y - 1.6, 5.5, 3.4);
  }
  stroke(ctx, '#664539', 9, [[-13, 4], [14, -5]]);
  stroke(ctx, '#906343', 7, [[-13, -4], [15, 4]]);
  if (fire.fuel <= 0) return;
  const sway = Math.sin(time * 22) * 5;
  glow(ctx, '#ff9148', 0, -14, 71, .56);
  polygon(ctx, '#f76c39', [[-19, 1], [-20, -19], [-12, -15], [-13, -33], [-4, -27], [1, -53 + sway],
    [12, -39], [14, -20], [25, -29], [22, -10], [13, 2]]);
  polygon(ctx, '#ffad54', [[-12, 1], [-14, -18], [-7, -14], [-2, -36], [9, -27 + sway], [9, -12], [17, -17], [12, 1]]);
  polygon(ctx, '#fff0a3', [[-5, 0], [-7, -11], [0, -9], [4, -24], [7, -13], [10, -8], [5, 1]]);
  for (let i = 0; i < 18; i++) {
    const rise = (time * (36 + i % 6 * 7) + i * 19) % 100;
    const drift = Math.sin(i * 8 + rise * .07) * (6 + rise * .21) + rise * .18;
    ellipse(ctx, i % 2 ? '#ffc875' : '#ff9058', drift, -16 - rise, 1.9 - rise / 100, 1.1);
  }
}

export function leanTo(ctx) {
  shadow(ctx, 73, 13);
  const ink = '#4b453e';
  polygon(ctx, '#5a483c', [[-56, 1], [-46, -58], [-5, -86], [56, -59], [64, 2], [22, 15]], ink, 2);
  polygon(ctx, '#253935', [[-47, 2], [-31, -43], [-7, -62], [20, 10], [9, 14]], '#755a46', 1.5);
  polygon(ctx, '#93745d', [[-6, -62], [54, -53], [64, 2], [22, 14]], ink, 1.5);
  for (let i = 0; i < 8; i++) stroke(ctx, '#5b5042', 1.5, [[4 + i * 6, -57 + i * .8], [26 + i * 5, 11 - i * 1.2]]);
  polygon(ctx, '#c29b61', [[-71, -19], [-35, -73], [13, -99], [62, -71], [76, -47],
    [1, -66], [-33, -25]], ink, 2.4);
  polygon(ctx, '#9c714e', [[13, -99], [62, -71], [76, -47], [1, -66]]);
  polygon(ctx, '#edbf77', [[-70, -20], [-34, -73], [13, -99], [4, -88], [-25, -72], [-61, -20]]);
  for (let i = 0; i < 30; i++) {
    const t = i / 29;
    const x = -64 + 75 * t;
    const y = -24 - 72 * t;
    stroke(ctx, i % 3 ? '#eed08777' : '#886142aa', 1.25, [[x, y], [x + 9, y + 3], [x + 17, y + 9 + t * 15]]);
  }
  stroke(ctx, '#ac7750', 4, [[-49, 0], [-36, -28], [0, -68], [23, 11]]);
  stroke(ctx, '#e1b374', 2, [[-70, -20], [-34, -73], [13, -99], [61, -71]]);
  polygon(ctx, '#788274', [[-27, 6], [-3, 7], [19, 18], [-17, 18]], ink, 1);
  stroke(ctx, '#b7ac90', 1, [[-18, 10], [3, 13], [8, 16]]);
}

export function snare(ctx, trap) {
  shadow(ctx, 38, 11);
  ellipse(ctx, '#453d3460', 0, 0, 31, 11);
  for (const [x, y] of [[-29, -2], [24, -5], [3, 8]]) {
    stroke(ctx, '#6c4736', 7, [[x - 1, y + 3], [x + 1, y - 14]]);
    stroke(ctx, '#efb977', 2, [[x - 1, y - 4], [x + 1, y - 14]]);
    stroke(ctx, '#e6cc9d', 2, [[x - 4, y - 7], [x + 4, y - 6]]);
  }
  ctx.beginPath();
  ctx.ellipse(trap.snapped ? 9 : -1, -3, trap.snapped ? 12 : 28, 8.5, -.10, 0, Math.PI * 2);
  ctx.strokeStyle = '#352e32';
  ctx.lineWidth = 5;
  ctx.stroke();
  ctx.strokeStyle = trap.snapped ? '#aa896e' : '#ffe0a0';
  ctx.lineWidth = 2.3;
  ctx.stroke();
  stroke(ctx, '#cfab78', 2, [[-29, -11], [-20, -7], [4, 0], [23, -10]]);
}
