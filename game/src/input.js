import { HEIGHT, WIDTH } from './config.js';

export function createInput(canvas, wakeAudio) {
  const held = new Set();
  const presses = [];
  let pointer = null;
  let down = false;

  function updatePointer(event) {
    const box = canvas.getBoundingClientRect();
    pointer = {
      x: (event.clientX - box.left) * WIDTH / box.width,
      y: (event.clientY - box.top) * HEIGHT / box.height,
    };
  }
  canvas.addEventListener('pointermove', updatePointer);
  canvas.addEventListener('pointerdown', event => {
    if (event.button !== 0) return;
    wakeAudio();
    updatePointer(event);
    presses.push({ click: { ...pointer } });
    down = true;
    canvas.setPointerCapture(event.pointerId);
  });
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    canvas.addEventListener(type, () => { down = false; });
  }
  canvas.addEventListener('pointerleave', () => { if (!down) pointer = null; });
  const valid = /^(Key[WASDPM]|Arrow(Left|Right|Up|Down)|(?:Digit|Numpad)[1-8]|Space|Escape|Enter)$/;
  window.addEventListener('keydown', event => {
    if (!valid.test(event.code)) return;
    event.preventDefault();
    wakeAudio();
    if (!held.has(event.code)) presses.push({ key: event.code });
    held.add(event.code);
  });
  window.addEventListener('keyup', event => held.delete(event.code));
  window.addEventListener('blur', () => { held.clear(); down = false; });
  const any = (...keys) => Number(keys.some(key => held.has(key)));
  return () => ({
    x: any('KeyD', 'ArrowRight') - any('KeyA', 'ArrowLeft'),
    y: any('KeyS', 'ArrowDown') - any('KeyW', 'ArrowUp'),
    presses: presses.splice(0), pointer, down,
  });
}
