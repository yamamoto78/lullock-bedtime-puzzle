// sound.js — the quiet: a soft WebAudio ambient drone, synthesized, no files.
// Two low sine tones through a low-pass filter, breathing slowly on a low
// oscillator; a soft chime when a star is settled. Volume follows the dimness,
// so the sound quiets gradually as the session winds down. Nothing sudden.

export function createSound() {
  return {
    context: null,
    master: null,
    droneGain: null,
    muted: false,
    started: false,
  };
}

export function startAmbientSound(sound) {
  if (sound.started) return;
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    sound.context = ctx;
    const master = ctx.createGain();
    master.gain.value = 0;
    master.connect(ctx.destination);
    sound.master = master;

    // The drone: two low sines, a fifth apart, through a gentle low-pass.
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 420;
    const droneGain = ctx.createGain();
    droneGain.gain.value = 0.5;
    filter.connect(droneGain);
    droneGain.connect(master);
    sound.droneGain = droneGain;
    for (const freq of [110, 164.81]) {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = freq;
      osc.connect(filter);
      osc.start();
    }
    // A slow swell, one breath of the room every twelve seconds.
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 1 / 12;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 0.12;
    lfo.connect(lfoGain);
    lfoGain.connect(droneGain.gain);
    lfo.start();

    sound.started = true;
  } catch (err) {
    sound.started = false; // silence is fine; the game plays on without sound
  }
}

// Called every frame: ease the master volume toward the wind-down target.
export function updateAmbientVolume(sound, quiet) {
  if (!sound.started || !sound.master) return;
  const target = sound.muted ? 0 : 0.11 * (1 - quiet);
  const now = sound.context.currentTime;
  sound.master.gain.setTargetAtTime(target, now, 0.6);
}

// A soft three-note chime when a star settles, quieter the later it comes.
export function playSettleChime(sound, quiet) {
  if (!sound.started || sound.muted) return;
  const ctx = sound.context;
  const base = 0.16 * (1 - quiet * 0.7);
  [523.25, 659.25, 783.99].forEach((freq, i) => {
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.value = freq;
    const gain = ctx.createGain();
    const t = ctx.currentTime + i * 0.22;
    gain.gain.setValueAtTime(0, t);
    gain.gain.linearRampToValueAtTime(base, t + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 1.6);
    osc.connect(gain);
    gain.connect(sound.master);
    osc.start(t);
    osc.stop(t + 1.8);
  });
}

// A barely-there wooden tick while the dial turns, so the turn feels real.
export function playTurnTick(sound, quiet) {
  if (!sound.started || sound.muted) return;
  const ctx = sound.context;
  const osc = ctx.createOscillator();
  osc.type = 'sine';
  osc.frequency.value = 220;
  const gain = ctx.createGain();
  const t = ctx.currentTime;
  gain.gain.setValueAtTime(0.03 * (1 - quiet), t);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);
  osc.connect(gain);
  gain.connect(sound.master);
  osc.start(t);
  osc.stop(t + 0.15);
}
