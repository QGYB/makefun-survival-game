export function polygon(ctx, color, points, edge, width = 1) {
  ctx.beginPath();
  ctx.moveTo(...points[0]);
  for (const point of points.slice(1)) ctx.lineTo(...point);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  if (edge) {
    ctx.lineJoin = 'round';
    ctx.lineWidth = width;
    ctx.strokeStyle = edge;
    ctx.stroke();
  }
}

export function stroke(ctx, color, width, points) {
  ctx.beginPath();
  ctx.moveTo(...points[0]);
  for (const point of points.slice(1)) ctx.lineTo(...point);
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.stroke();
}

export function ellipse(ctx, color, x, y, rx, ry, rotate = 0) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rotate, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
}

export function glow(ctx, color, x, y, radius, strength = 1, flatten = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1, flatten);
  ctx.globalAlpha *= strength;
  const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, radius);
  gradient.addColorStop(0, color);
  gradient.addColorStop(1, color + '00');
  ctx.fillStyle = gradient;
  ctx.fillRect(-radius, -radius, radius * 2, radius * 2);
  ctx.restore();
}

export function gradient(ctx, y1, y2, colors) {
  const fill = ctx.createLinearGradient(0, y1, 0, y2);
  colors.forEach((color, i) => fill.addColorStop(i / (colors.length - 1), color));
  return fill;
}
