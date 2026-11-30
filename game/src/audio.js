const VOICES = {
  wood: [[178, 56, 0.13, 'triangle'], [86, 44, 0.2, 'sine']],
  stone: [[650, 190, 0.12, 'triangle'], [1210, 520, 0.07, 'sine']],
  berries: [[520, 780, 0.12, 'sine'], [900, 1040, 0.19, 'sine']],
  fire: [[130, 240, 0.29, 'triangle'], [330, 510, 0.36, 'sine']],
  strike: [[260, 77, 0.19, 'triangle']],
  hurt: [[101, 42, 0.27, 'sawtooth']],
  howl: [[206, 327, 0.82, 'triangle'], [413, 654, 0.7, 'sine']],
  dawn: [[392, 393, 0.55, 'sine'], [587, 589, 0.8, 'sine']],
};

export function createAudio() {
  let context;
  let muted = false;
  return {
    get muted() { return muted; },
    unlock() {
      if (!window.AudioContext) return;
      context ??= new AudioContext();
      if (context.state === 'suspended') void context.resume().catch(() => {});
    },
    toggle() { muted = !muted; },
    play(name) {
      if (!context || muted || context.state !== 'running') return;
      for (const [from, to, duration, type] of VOICES[name]) {
        const start = context.currentTime;
        const oscillator = context.createOscillator();
        const volume = context.createGain();
        oscillator.type = type;
        oscillator.frequency.setValueAtTime(from, start);
        oscillator.frequency.exponentialRampToValueAtTime(to, start + duration);
        volume.gain.setValueAtTime(0.001, start);
        volume.gain.exponentialRampToValueAtTime(type === 'sine' ? 0.043 : 0.065, start + 0.022);
        volume.gain.exponentialRampToValueAtTime(0.001, start + duration);
        oscillator.connect(volume).connect(context.destination);
        oscillator.start(start);
        oscillator.stop(start + duration);
        oscillator.onended = () => { oscillator.disconnect(); volume.disconnect(); };
      }
    },
  };
}
