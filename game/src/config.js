export const WIDTH = 1280;
export const HEIGHT = 720;
export const STEP = 1 / 60;
export const CYCLE = 76;
export const NIGHT = 48;
export const DAWN = 70;
export const REACH = 78;
export const FIRE_RADIUS = 137;
export const FIELD = { left: 26, right: 1254, top: 286, bottom: 596 };

export function clamp(value, min = 0, max = 1) {
  return Math.min(max, Math.max(min, value));
}

export function distance(a, b) {
  return Math.hypot(b.x - a.x, b.y - a.y);
}

export function randomStream(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}
