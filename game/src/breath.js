// breath.js — the closing breathing cue: three slow breaths, in for four
// seconds, out for six, a circle that grows and shrinks with the breath.
// No counting down, no pressure: just in, and out, and done.

export const BREATH_IN_SECONDS = 4;
export const BREATH_OUT_SECONDS = 6;
export const TOTAL_BREATHS = 3;

export function createBreath() {
  return {
    active: false,
    breath: 1, // 1..3
    phase: 'in', // 'in' | 'out'
    phaseTime: 0, // seconds into the current phase
    done: false,
  };
}

export function startBreathing(breath) {
  breath.active = true;
  breath.breath = 1;
  breath.phase = 'in';
  breath.phaseTime = 0;
  breath.done = false;
}

export function updateBreath(breath, dt) {
  if (!breath.active || breath.done) return;
  breath.phaseTime += dt;
  const phaseLength = breath.phase === 'in' ? BREATH_IN_SECONDS : BREATH_OUT_SECONDS;
  if (breath.phaseTime >= phaseLength) {
    breath.phaseTime = 0;
    if (breath.phase === 'in') {
      breath.phase = 'out';
    } else if (breath.breath >= TOTAL_BREATHS) {
      breath.done = true;
    } else {
      breath.breath += 1;
      breath.phase = 'in';
    }
  }
}

// 0..1 through the current phase, eased so the circle never jumps.
export function breathProgress(breath) {
  const phaseLength = breath.phase === 'in' ? BREATH_IN_SECONDS : BREATH_OUT_SECONDS;
  const raw = Math.min(1, breath.phaseTime / phaseLength);
  return raw * raw * (3 - 2 * raw);
}

export function breathLine(breath) {
  if (breath.done) return 'Good night.';
  return breath.phase === 'in' ? 'Breathe in…' : 'Breathe out…';
}

export function breathCountLine(breath) {
  if (breath.done) return 'Three slow breaths. The light stays low.';
  return `Slow breath ${breath.breath} of ${TOTAL_BREATHS}`;
}
