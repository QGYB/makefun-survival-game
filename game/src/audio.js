const sounds = {
  wood: [138, 59, .12, 'triangle'], stone: [440, 132, .09, 'triangle'],
  berries: [520, 720, .15, 'sine'], herbs: [630, 970, .22, 'sine'],
  salve: [380, 950, .42, 'sine'], build: [190, 390, .22, 'triangle'],
  hurt: [135, 74, .22, 'triangle'], strike: [235, 66, .14, 'sawtooth'],
  snap: [430, 52, .23, 'square'], windup: [76, 132, .28, 'sawtooth'],
  charge: [148, 47, .38, 'triangle'], howl: [268, 188, .72, 'sine'],
  thunder: [72, 31, .8, 'triangle'], dawn: [392, 790, .64, 'sine'],
};

export function createAudio() {
  let context;
  const audio = {
    muted: false,
    wake() {
      if (!window.AudioContext) return;
      context ??= new AudioContext();
      if (context.state === 'suspended') context.resume().catch(() => {});
    },
    play(name) {
      if (!context || audio.muted || !sounds[name] || context.state !== 'running') return;
      const [start, end, duration, wave] = sounds[name];
      const time = context.currentTime;
      const tone = context.createOscillator();
      const envelope = context.createGain();
      tone.type = wave;
      tone.frequency.setValueAtTime(start, time);
      tone.frequency.exponentialRampToValueAtTime(end, time + duration);
      envelope.gain.setValueAtTime(.001, time);
      envelope.gain.exponentialRampToValueAtTime(.08, time + .018);
      envelope.gain.exponentialRampToValueAtTime(.001, time + duration);
      tone.connect(envelope).connect(context.destination);
      tone.start(time);
      tone.stop(time + duration);
    },
  };
  return audio;
}
