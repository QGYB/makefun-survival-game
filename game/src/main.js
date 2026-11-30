import { STEP } from './config.js';
import { createWorld, advanceWorld } from './world.js';
import { createPlayer, advancePlayer } from './player.js';
import { interact, pickTarget, useSlot, tendFires } from './crafting.js';
import { advanceWolves } from './enemies.js';
import { createInput } from './input.js';
import { createAudio } from './audio.js';
import { createRenderer } from './render.js';
import { SHOT_SEED, stageShot } from './shots.js';

const canvas = document.querySelector('#vale');
const params = new URLSearchParams(location.search);
const shot = params.get('shot');
const seed = shot ? SHOT_SEED : Number(params.get('seed') ?? SHOT_SEED) >>> 0;
const audio = createAudio();
const draw = createRenderer(canvas);
let state;

function reset() {
  state = { world: createWorld(seed), player: createPlayer(), screen: shot ? 'play' : 'start' };
}

function advance(dt, control) {
  const { player, world } = state;
  const previousDawns = world.survived;
  advanceWorld(world, dt);
  advancePlayer(player, world, control, dt);
  if (control.target) interact(world, player, control.target, audio.play);
  if (control.slot) useSlot(control.slot, world, player, audio.play);
  tendFires(world, dt);
  advanceWolves(world, player, dt, audio.play);
  if (world.survived > previousDawns) audio.play('dawn');
  if (player.health <= 0) state.screen = 'lost';
  else if (world.survived >= 3) state.screen = 'won';
}

reset();
if (shot) {
  const pointer = stageShot(shot, state, advance);
  draw(state, pointer, false);
  requestAnimationFrame(() => { window.__shotReady = true; });
} else {
  const input = createInput(canvas, audio.unlock);
  let last = performance.now();
  let accumulator = 0;
  const queued = [];
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && state.screen === 'play') state.screen = 'pause';
  });
  function frame(now) {
    const control = input.take();
    const wasPlaying = state.screen === 'play';
    let actionClick = false;
    for (const key of control.presses) {
      if (key === 'KeyM') audio.toggle();
      if (key === 'KeyP' || key === 'Escape') {
        if (state.screen === 'play') state.screen = 'pause';
        else if (state.screen === 'pause') state.screen = 'play';
      }
      if (key === 'Space' || key === 'Enter' || key === 'Click') {
        if (state.screen === 'start' || state.screen === 'lost' || state.screen === 'won') {
          reset();
          state.screen = 'play';
        } else if (state.screen === 'pause' && key !== 'Click') state.screen = 'play';
        else if (key === 'Click') actionClick = wasPlaying;
      }
      if (state.screen === 'play' && key.startsWith('Digit')) queued.push(Number(key.at(-1)));
    }
    if (state.screen === 'play') {
      accumulator += Math.min((now - last) / 1000, 0.1);
      if (actionClick && control.pointer) queued.push(pickTarget(state.world, control.pointer));
      while (accumulator >= STEP && state.screen === 'play') {
        const action = queued.shift();
        control.slot = typeof action === 'number' ? action : 0;
        control.target = action && typeof action === 'object' ? action
          : control.clicking && control.pointer ? pickTarget(state.world, control.pointer) : null;
        advance(STEP, control);
        accumulator -= STEP;
      }
    } else {
      accumulator = 0;
      queued.length = 0;
    }
    last = now;
    draw(state, control.pointer, audio.muted);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
