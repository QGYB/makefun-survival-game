import { WIDTH, HEIGHT } from './config.js';

export function createInput(canvas, activate) {
  const held = new Set();
  const presses = [];
  let pointer = null;
  let clicking = false;
  const supported = /^(Key[WASDPM]|Arrow(Left|Right|Up|Down)|Digit[1-4]|Space|Enter|Escape)$/;
  window.addEventListener('keydown', event => {
    if (!supported.test(event.code)) return;
    event.preventDefault();
    activate();
    held.add(event.code);
    if (!event.repeat) presses.push(event.code);
  });
  window.addEventListener('keyup', event => held.delete(event.code));
  window.addEventListener('blur', () => { held.clear(); clicking = false; });
  function locate(event) {
    const bounds = canvas.getBoundingClientRect();
    pointer = {
      x: (event.clientX - bounds.left) * WIDTH / bounds.width,
      y: (event.clientY - bounds.top) * HEIGHT / bounds.height,
    };
  }
  canvas.addEventListener('pointermove', locate);
  canvas.addEventListener('pointerleave', () => { pointer = null; });
  canvas.addEventListener('pointerdown', event => {
    if (event.button !== 0) return;
    activate();
    locate(event);
    clicking = true;
    presses.push('Click');
  });
  window.addEventListener('pointerup', () => { clicking = false; });
  return {
    take() {
      const down = (...codes) => codes.some(code => held.has(code));
      return {
        x: Number(down('KeyD', 'ArrowRight')) - Number(down('KeyA', 'ArrowLeft')),
        y: Number(down('KeyS', 'ArrowDown')) - Number(down('KeyW', 'ArrowUp')),
        pointer, clicking, presses: presses.splice(0),
      };
    },
  };
}
