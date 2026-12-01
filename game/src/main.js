import { STEP } from './config.js';
import { createAudio } from './audio.js';
import { selectTarget } from './forage.js';
import { slotAt } from './hud.js';
import { createInput } from './input.js';
import { createRenderer } from './render.js';
import { stageShot } from './shots.js';
import { advance, newGame } from './simulation.js';

const canvas = document.getElementById('vale');
const query = new URLSearchParams(location.search);
const shot = query.get('shot');
const seed = shot ? 3019 : Number(query.get('seed') ?? 3019) >>> 0;
const render = createRenderer(canvas, seed);
const audio = createAudio();

if (shot) {
  const { state, pointer } = stageShot(shot);
  render(state, { pointer, muted: false });
  requestAnimationFrame(() => { window.__shotReady = true; });
} else {
  let state = newGame(seed);
  let last = performance.now();
  let elapsed = 0;
  const queue = [];
  const poll = createInput(canvas, audio.wake);

  document.addEventListener('visibilitychange', () => {
    if (document.hidden && state.screen === 'play') state.screen = 'pause';
  });

  function frame(now) {
    const controls = poll();
    for (const { key, click } of controls.presses) {
      if (key === 'KeyM') {
        audio.muted = !audio.muted;
        continue;
      }
      const pause = key === 'KeyP' || key === 'Escape';
      const accept = key === 'Space' || key === 'Enter';
      if (state.screen !== 'play' && state.screen !== 'pause' && (accept || click)) {
        state = newGame(seed, 'play');
      } else if (state.screen === 'pause' && (pause || accept || click)) {
        state.screen = 'play';
      } else if (state.screen === 'play' && pause) {
        state.screen = 'pause';
        queue.length = 0;
      } else if (state.screen === 'play' && (click || /^(Digit|Numpad)/.test(key))) {
        const slot = click ? slotAt(click) : Number(key.at(-1));
        queue.push(slot ? { slot } : { target: selectTarget(state.world, click) });
      }
    }
    if (state.screen === 'play') {
      elapsed += Math.min(.1, (now - last) / 1000);
      while (elapsed >= STEP && state.screen === 'play') {
        const command = queue.shift() ?? {};
        if (!command.slot && !command.target && controls.down && controls.pointer && !slotAt(controls.pointer)) {
          command.target = selectTarget(state.world, controls.pointer);
        }
        advance(state, { x: controls.x, y: controls.y, ...command }, STEP, audio.play);
        elapsed -= STEP;
      }
    } else {
      elapsed = 0;
      queue.length = 0;
    }
    render(state, { pointer: controls.pointer, muted: audio.muted });
    last = now;
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
