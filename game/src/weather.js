import { HEIGHT, WIDTH, randomStream } from './config.js';
import { glow, stroke } from './art.js';

const random = randomStream(4925);
const rain = Array.from({ length: 270 }, () => [random() * 1440, random() * HEIGHT, random()]);

export function drawWeather(ctx, world) {
  if (world.phase === 'Dawn') {
    for (let i = 0; i < 16; i++) {
      const x = ((i * 187 + world.time * (11 + i % 3)) % 1640) - 180;
      const y = 247 + i * 19 + Math.sin(i * 11) * 15;
      glow(ctx, i % 2 ? '#f7dfbd' : '#cee3e2', x, y, 195 + i * 4, .29, .16);
    }
    glow(ctx, '#ffebbd', 335, 202, 260, .19);
  }
  if (world.rain > .03) {
    ctx.beginPath();
    for (const [x0, y0, weight] of rain) {
      if (weight > world.rain) continue;
      const x = (x0 + 1440 - world.time * (120 + 100 * weight) % 1440) % 1440;
      const y = (y0 + world.time * (260 + weight * 310)) % HEIGHT;
      ctx.moveTo(x, y);
      ctx.lineTo(x - 4 - world.rain * 7, y + 8 + 16 * weight);
    }
    ctx.strokeStyle = 'rgba(188,216,250,' + (.14 + world.rain * .22) + ')';
    ctx.lineWidth = 1;
    ctx.stroke();
  }
  if (world.flash > .02) {
    ctx.fillStyle = 'rgba(198,214,255,' + world.flash * .20 + ')';
    ctx.fillRect(0, 0, WIDTH, HEIGHT);
    const root = 780 + world.events.lightning % 3 * 84;
    ctx.save();
    ctx.globalAlpha = Math.min(1, world.flash * 1.18);
    stroke(ctx, '#a3b8fe77', 10, [[root + 44, 67], [root - 14, 129], [root + 15, 144], [root - 32, 230]]);
    stroke(ctx, '#f8f6ff', 2.4, [[root + 44, 67], [root - 14, 129], [root + 15, 144], [root - 32, 230]]);
    stroke(ctx, '#dce5ff', 1.3, [[root + 15, 144], [root + 47, 164], [root + 53, 192]]);
    ctx.restore();
  }
}
