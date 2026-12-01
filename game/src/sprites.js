import { seededRandom } from './world.js';
import { glow, line, oval, shape } from './art.js';

const INK = '#172e2c';

function shadow(ctx, width, height) {
  oval(ctx, 6, 4, width, height, '#14292255');
  oval(ctx, 1, 1, width*.72, height*.63, '#152a2670');
}

function drawPine(ctx, node) {
  const random = seededRandom(node.style * 79 + 89);
  const size = 0.75 + random() * .47;
  ctx.scale(size, size);
  shadow(ctx, 46, 13);
  shape(ctx, '#694b37', [[-10,4],[-5,node.stock ? -67 : -21],[7,node.stock ? -65 : -21],[11,3], [1,7]], INK, 2);
  line(ctx, '#ac8050', 2, [[-3,0],[0,node.stock ? -62 : -18]]);
  if (!node.stock) {
    shape(ctx, '#d9aa69', [[-10,-16],[-6,-26],[2,-23],[9,-28],[12,-15],[4,-11]], INK, 2);
    line(ctx, '#8d593d', 2, [[-5,-18],[0,-21],[6,-17]]);
    return;
  }
  const g = ctx.createLinearGradient(-45, 0, 42, 0);
  g.addColorStop(0, '#5e8f61');
  g.addColorStop(.43, '#3e7757');
  g.addColorStop(1, '#244e45');
  const slope = random()*9-4;
  for (let tier = 0; tier < 4; tier += 1) {
    const y = -109 + tier*22;
    const w = 22 + tier*8;
    const x = slope*(1-tier*.23);
    shape(ctx, g, [[x,y-35],[x+w*.53,y-6],[x+w,y+14],[x+w*.62,y+9],[x+w*.74,y+18],
      [x+w*.22,y+16],[x,y+21],[x-w*.34,y+15],[x-w*.88,y+18],[x-w*.72,y+11],[x-w,y+13],[x-w*.45,y-5]], '#294f40', 1.5);
    line(ctx, '#9aaf6b80', 1.4, [[x-2,y-26],[x-w*.43,y-1],[x-w*.85,y+10]]);
    for (let i = 0; i < 12; i += 1) {
      const py = y-13 + random()*26;
      const px = x + (random()-.56)*w*1.14*(py-y+22)/33;
      line(ctx, i%2 ? '#c6c38345' : '#163d3765', 1, [[px,py],[px-3,py+4]]);
    }
  }
}

function drawStone(ctx, style, stock) {
  shadow(ctx, 22, 7);
  const rock = [[-23,-4],[-18,-19],[-5,-26],[14,-23],[23,-11],[19,-1],[2,4]];
  ctx.scale(stock ? 1 : .62, stock ? 1 : .62);
  shape(ctx, '#6e8881', rock, '#314b44', 1.7);
  shape(ctx, '#adb4a0', [[-18,-19],[-5,-26],[14,-23],[8,-13],[-8,-10]]);
  shape(ctx, '#455e5a', [[8,-13],[14,-23],[23,-11],[19,-1],[2,4]]);
  line(ctx, '#c3c3a8', 1, [[-17,-17],[-5,-23],[10,-21]]);
  for (let i = 0; i < 5; i += 1) oval(ctx, -16+i*6, -8 + (i*style)%7, 3, 1.5, '#899866');
}

function drawShrub(ctx, node) {
  shadow(ctx, 24, 9);
  line(ctx, '#594f39', 2, [[1,3],[1,-12],[10,-23]]);
  const random = seededRandom(node.style + 482);
  for (let i = 0; i < 19; i += 1) {
    const a = i*2.4;
    const x = Math.cos(a)*random()*24;
    const y = -14 + Math.sin(a)*random()*14;
    shape(ctx, ['#2d5d46','#4a7951','#658b50','#9ba25f'][i%4],
      [[x-7,y+2],[x-4,y-4],[x+2,y-6],[x+8,y-3],[x+4,y+2],[x,y+4]], '#2d5a44');
    if (node.stock && i%3 === 0) {
      oval(ctx, x+1, y+4, 4, 3.6, '#ac4b52');
      oval(ctx, x, y+3, 1.4, 1.2, '#f19983');
    }
  }
}

function drawWayfarer(ctx, player, time) {
  ctx.scale(1.45, 1.45);
  const step = player.moving ? Math.sin(time*20)*4 : 0;
  const bob = player.moving ? Math.abs(step)*.45 : 0;
  shadow(ctx, 23, 8);
  ctx.scale(player.facing, 1);
  line(ctx, '#23313a', 7, [[-7,-14],[-8,-4+step],[-9,0+step],[-4,0+step]]);
  line(ctx, '#283a40', 7, [[6,-15],[7,-5-step],[9,-1-step],[14,-1-step]]);
  ctx.translate(0,-bob);
  shape(ctx, player.hurtUntil > time+.85 ? '#e89776' : '#d45b39',
    [[-15,-34],[-5,-47],[9,-44],[17,-32],[16,-19],[14,-13],[4,-10],[-5,-14],[-17,-12],[-12,-23]], '#392e34', 2);
  shape(ctx, '#693842', [[-14,-32],[-7,-31],[-5,-19],[9,-13],[4,-10],[-5,-14],[-17,-12],[-12,-23]]);
  shape(ctx, '#ffab62', [[-15,-34],[-5,-47],[9,-44],[17,-32],[9,-27],[-1,-29]]);
  shape(ctx, '#f1c48a', [[1,-39],[9,-39],[15,-34],[11,-30],[3,-32]]);
  oval(ctx, 9, -35, 1.15, 1.4, '#3a3232');
  line(ctx, '#f1a766', 1.6, [[-15,-33],[-6,-45],[7,-43]]);
  shape(ctx, '#536765', [[-12,-30],[-17,-33],[-24,-27],[-23,-17],[-15,-15]], '#293633', 1.4);
  line(ctx, '#e8ac64', 2, [[-20,-27],[-16,-25],[-16,-18]]);
  line(ctx, '#ad654a', 6, [[9,-27],[15,-22],[22,-24]]);
  line(ctx, '#4a3a36', 1.5, [[22,-24],[25,-24],[27,-20],[25,-16]]);
  glow(ctx, 25, -14, 19, '#ffb54a', .68);
  shape(ctx, '#ffc776', [[21,-20],[30,-20],[32,-9],[20,-9]], '#543a36', 1.6);
  line(ctx, '#fff1ab', 2, [[24,-17],[24,-12],[27,-12]]);
  if (player.torchUntil > time) {
    line(ctx, '#743f27', 5, [[19,-22],[34,-43]]);
    glow(ctx, 35, -47, 32, '#ff982e', .83);
    const flicker = Math.sin(time*23)*4;
    shape(ctx, '#ff8b3b', [[32,-43],[28,-53],[34,-51],[35,-67+flicker],[43,-53],[40,-45]]);
    shape(ctx, '#fff2a0', [[34,-44],[32,-52],[37,-58],[40,-51],[38,-44]]);
  }
}

function drawFire(ctx, fire, time) {
  ctx.scale(1.27, 1.27);
  shadow(ctx, 29, 11);
  for (let i = 0; i < 11; i += 1) {
    const a = i*Math.PI*2/11;
    const x = Math.cos(a)*25;
    const y = Math.sin(a)*8;
    oval(ctx, x, y, 6, 4.9, '#465757');
    oval(ctx, x-1, y-1.3, 4.7, 3.2, '#8a9182');
  }
  line(ctx, '#513b32', 8, [[-13,3],[12,-6]]);
  line(ctx, '#725138', 7, [[-13,-5],[14,3]]);
  if (fire.fuel <= 0) return;
  const flicker = Math.sin(time*19)*6;
  glow(ctx, 0, -14, 61, '#ff9d51', .45);
  shape(ctx, '#f47a37', [[-15,-3],[-17,-17],[-8,-13],[-9,-30],[1,-23],[6,-43+flicker],
    [16,-21],[15,-13],[21,-18],[18,-4],[8,1]]);
  shape(ctx, '#ffbb58', [[-8,-4],[-9,-17],[-2,-13],[6,-28+flicker*.5],[12,-15],[11,-7],[15,-9],[7,1]]);
  shape(ctx, '#fff0ad', [[-2,0],[-5,-10],[2,-7],[6,-17],[8,-9],[7,0]]);
  for (let i = 0; i < 11; i += 1) {
    const rise = (time * (30+i%3*10)+i*17)%86;
    if (rise < 8) continue;
    const x = Math.sin(i*29+rise*.07)*(7+rise*.29);
    oval(ctx, x, -14-rise, 1.6-rise/110, 1.6-rise/110, '#ffce7e');
  }
  for (let i = 0; i < 5; i += 1) {
    const age = (time*.65 + i*.20) % 1;
    oval(ctx, age*37, -38-age*80, 6+age*13, 4+age*10, 'rgba(215,199,166,' + (1-age)*.12 + ')');
  }
}

function drawShelter(ctx) {
  ctx.scale(1.12, 1.12);
  shadow(ctx, 63, 17);
  shape(ctx, '#553b32', [[-50,4],[-49,-36],[-12,-71],[48,-50],[53,3],[7,12]], '#2a3531', 2);
  shape(ctx, '#242d2b', [[-39,3],[-26,-37],[6,-59],[28,6],[8,12]], '#734e39', 2);
  shape(ctx, '#a17a58', [[6,-59],[46,-48],[53,3],[28,6]]);
  for (let i = 0; i < 4; i += 1) line(ctx, '#533e35', 2, [[11+i*8,-53+i*2],[32+i*5,4-i*.6]]);
  shape(ctx, '#c89959', [[-61,-30],[-18,-77],[20,-86],[59,-47],[66,-34],[10,-58],[-35,-18]], '#3e4736', 2);
  shape(ctx, '#a16b41', [[20,-86],[59,-47],[66,-34],[10,-58]]);
  shape(ctx, '#ddad6a', [[-61,-30],[-18,-77],[20,-86],[10,-58],[-35,-18]]);
  for (let i = 0; i < 27; i += 1) {
    const u = i/26;
    const x = -58 + 75*u;
    const y = -31 - 54*u;
    line(ctx, i%2 ? '#efc17a' : '#8c623d', 1.15,
      [[x,y],[x-1+u*3,y+7],[x+18-u*20,y+13+u*12]]);
  }
  for (let i = 0; i < 12; i += 1) {
    const t = i/11;
    line(ctx, i%2 ? '#ce9454' : '#805436', 1.2,
      [[20+t*38,-84+t*39],[15+t*49,-59+t*24]]);
  }
  line(ctx, '#e3b77b', 3, [[-62,-29],[-18,-77],[20,-86],[58,-48]]);
  line(ctx, '#9a6c49', 4, [[-47,1],[-35,-19],[10,-58],[30,5]]);
  line(ctx, '#e3ab67', 2, [[6,-56],[15,-42]]);
  shape(ctx, '#70776b', [[-26,8],[5,8],[20,16],[-17,16]], '#313936', 1);
  line(ctx, '#b9b498', 1, [[-16,12],[8,12]]);
}

function drawWolf(ctx, wolf, time) {
  ctx.scale(1.27, 1.24);
  const stride = Math.sin(time*15 + wolf.gait)*5;
  shadow(ctx, 30, 7);
  ctx.scale(wolf.facing, 1);
  line(ctx, '#4e5970', 5, [[-16,-14],[-17-stride,-5],[-21-stride,1]]);
  line(ctx, '#465268', 5, [[12,-14],[14+stride,-6],[16+stride,0]]);
  shape(ctx, '#8695ad', [[-20,-18],[-34,-11],[-43,-15],[-33,-19],[-23,-26],[-14,-28],[-2,-23],
    [10,-28],[22,-25],[27,-21],[25,-12],[13,-8],[-5,-12],[-14,-9]], '#27364b', 1.7);
  shape(ctx, wolf.flashUntil > time ? '#e9d6b6' : '#5d6c88',
    [[-21,-20],[-11,-27],[-2,-22],[10,-27],[24,-24],[26,-12],[12,-10],[-8,-14],[-16,-10]]);
  line(ctx, '#78899f', 5, [[-15,-16],[-11+stride,-7],[-13+stride,0]]);
  line(ctx, '#74859d', 5, [[12,-15],[14-stride,-5],[20-stride,0]]);
  shape(ctx, '#798ba6', [[13,-26],[15,-38],[22,-30],[29,-37],[30,-26],[35,-20],[43,-17],[42,-12],[31,-9],[21,-15]], '#29374c', 1.7);
  shape(ctx, '#abb4c2', [[25,-18],[42,-16],[42,-12],[31,-9],[23,-13]]);
  line(ctx, '#c5cada', 1, [[16,-36],[20,-27],[27,-25]]);
  glow(ctx, 28,-22, 8, '#ff524b', .55);
  oval(ctx, 28,-22, 2.8,1.45,'#ff7267');
  oval(ctx, 42,-16, 2.7,2,'#263043');
}

export function drawObject(ctx, object, time) {
  ctx.save();
  ctx.translate(object.x, object.y);
  if (object.kind === 'wood') drawPine(ctx, object);
  else if (object.kind === 'stone') drawStone(ctx, object.style, object.stock);
  else if (object.kind === 'berries') drawShrub(ctx, object);
  else if (object.kind === 'fire') drawFire(ctx, object, time);
  else if (object.kind === 'shelter') drawShelter(ctx);
  else if (object.kind === 'wolf') drawWolf(ctx, object, time);
  else drawWayfarer(ctx, object, time);
  ctx.restore();
}
