import { ellipse, glow, polygon, stroke } from './art.js';
import { shadow } from './resource-art.js';

export function traveler(ctx, player, time) {
  shadow(ctx, 34, 9);
  ctx.scale(player.facing * 1.18, 1.18);
  const step = player.moving ? Math.sin(time * 21) * 5 : 0;
  stroke(ctx, '#29373b', 7, [[-8, -21], [-9 + step, -7], [-9 + step, 0], [-4 + step, 0]]);
  stroke(ctx, '#3c4945', 7, [[7, -20], [7 - step, -7], [9 - step, -2], [14 - step, -2]]);
  const bob = Math.abs(step) * .27;
  ctx.translate(0, -bob);
  polygon(ctx, '#584b3a', [[-13, -42], [-22, -39], [-27, -28], [-23, -14], [-15, -12], [-8, -26]], '#313738', 2);
  stroke(ctx, '#c49f73', 2, [[-24, -30], [-17, -29], [-15, -19]]);
  polygon(ctx, player.hurtUntil > time + .8 ? '#f48f77' : '#bb564b',
    [[-13, -43], [-1, -49], [13, -41], [15, -31], [13, -19], [17, -12], [5, -10],
      [-4, -15], [-16, -10], [-22, -16], [-17, -27]], '#553a43', 2);
  polygon(ctx, '#853f47', [[-14, -41], [-8, -31], [-4, -17], [-16, -10], [-22, -16], [-17, -27]]);
  stroke(ctx, '#e98063', 1.8, [[-17, -21], [-13, -26], [-13, -35]]);
  stroke(ctx, '#dfb482', 2.8, [[-9, -31], [0, -25], [11, -24]]);
  polygon(ctx, '#e4895d', [[-14, -39], [-9, -53], [2, -60], [13, -54], [20, -43],
    [12, -34], [0, -34]], '#523f44', 2);
  polygon(ctx, '#ffc08a', [[-13, -42], [-8, -53], [2, -58], [12, -53], [18, -44], [8, -47], [-6, -44]]);
  polygon(ctx, '#e4ae8a', [[1, -43], [10, -46], [16, -42], [13, -36], [6, -37]], '#693f47');
  ellipse(ctx, '#40363c', 11, -42, 1.4, 1.4);
  stroke(ctx, '#e1a46f', 6, [[9, -29], [16, -25], [22, -26]]);
  if (player.torchUntil > time) {
    stroke(ctx, '#80573d', 5, [[20, -23], [34, -44]]);
    const flicker = Math.sin(time * 37) * 5;
    glow(ctx, '#ff994c', 35, -53, 36, .71);
    polygon(ctx, '#f96c39', [[30, -44], [27, -54], [32, -52], [36, -69 + flicker],
      [43, -56], [42, -47], [37, -43]]);
    polygon(ctx, '#fff2aa', [[32, -45], [32, -52], [37, -59], [39, -51], [37, -44]]);
  } else {
    stroke(ctx, '#734f39', 3, [[20, -20], [27, -32]]);
    polygon(ctx, player.hatchet ? '#c5d7c4' : '#8a9d89', [[24, -34], [32, -39], [39, -35], [35, -28], [28, -28]], '#354947');
  }
}

export function wolf(ctx, enemy, time) {
  shadow(ctx, 46, 9);
  ctx.scale(enemy.facing * 1.2, 1.15);
  const stride = Math.sin(time * 18 + enemy.gait) * (enemy.heldUntil > time ? 0 : 6);
  const edge = '#273c54';
  stroke(ctx, '#485975', 5.5, [[-18, -16], [-17 + stride, -7], [-25 + stride, 0]]);
  stroke(ctx, '#4a5b77', 5.2, [[13, -17], [15 - stride, -8], [20 - stride, 0]]);
  polygon(ctx, enemy.hitUntil > time ? '#f7d5c7' : '#8098b0',
    [[-21, -16], [-32, -11], [-46, -17], [-29, -21], [-18, -30], [-6, -25], [10, -31], [23, -24],
      [24, -11], [10, -9], [-7, -12], [-18, -8]], edge, 1.6);
  polygon(ctx, '#bbc7cc', [[-40, -17], [-29, -21], [-17, -29], [-7, -25], [8, -30], [20, -25], [2, -22], [-12, -19]]);
  stroke(ctx, '#7588a4', 5, [[-12, -16], [-15 - stride, -7], [-12 - stride, 0]]);
  stroke(ctx, '#7588a4', 5, [[19, -17], [16 + stride, -7], [22 + stride, 0]]);
  polygon(ctx, '#829ab3', [[11, -25], [12, -42], [22, -34], [29, -41], [30, -31], [38, -24],
    [48, -20], [45, -13], [31, -10], [22, -18]], edge, 1.5);
  polygon(ctx, '#b8c1c8', [[29, -22], [46, -19], [44, -13], [30, -10], [21, -18]]);
  ellipse(ctx, '#f77c6b', 30, -26, 2.9, 1.7);
  ellipse(ctx, '#354050', 46, -19, 2.9, 2);
}

export function brambleBoar(ctx, enemy, time) {
  shadow(ctx, 53, 13);
  ctx.scale(enemy.facing * 1.22, 1.19);
  const stride = Math.sin(time * (enemy.mode === 'charge' ? 28 : 13)) * (enemy.heldUntil > time ? 0 : 5);
  const tilt = enemy.mode === 'windup' || enemy.mode === 'charge' ? .12 : 0;
  ctx.rotate(tilt);
  const edge = '#4b3740';
  stroke(ctx, '#5a4646', 7, [[-24, -19], [-22 + stride, -7], [-25 + stride, -1]]);
  stroke(ctx, '#4b4146', 7, [[19, -18], [18 - stride, -5], [23 - stride, -1]]);
  stroke(ctx, '#766052', 2.5, [[-34, -29], [-42, -30], [-45, -25], [-44, -20]]);
  polygon(ctx, enemy.hitUntil > time ? '#ffc0a0' : '#947062',
    [[-36, -17], [-40, -29], [-34, -39], [-26, -41], [-29, -48], [-17, -44], [-15, -53],
      [-7, -47], [1, -55], [6, -47], [16, -50], [25, -42], [35, -28], [29, -15],
      [20, -9], [-7, -9], [-26, -11]], edge, 2);
  polygon(ctx, '#d39678', [[-36, -28], [-31, -38], [-25, -41], [-17, -44], [-15, -52], [-7, -47],
    [1, -54], [6, -47], [16, -49], [23, -43], [18, -37], [-4, -30]]);
  for (let i = 0; i < 8; i++) stroke(ctx, '#503c456f', 1.5, [[-25 + i * 6, -36 - i % 3 * 3], [-28 + i * 6, -30], [-31 + i * 6, -26]]);
  stroke(ctx, '#715751', 7, [[-16, -16], [-14 - stride, -5], [-18 - stride, 0]]);
  stroke(ctx, '#715751', 7, [[23, -17], [21 + stride, -6], [26 + stride, 0]]);
  polygon(ctx, '#a97765', [[20, -31], [21, -45], [32, -41], [34, -34], [44, -28],
    [52, -23], [49, -14], [38, -12], [27, -18]], edge, 1.8);
  polygon(ctx, '#fff0bf', [[32, -14], [39, -18], [43, -27], [44, -19], [40, -12], [34, -11]], '#aa795b');
  ellipse(ctx, '#fe9d62', 34, -31, 3, 2);
  ellipse(ctx, '#5a4346', 50, -21, 4.8, 5.2);
}
