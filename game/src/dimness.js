// dimness.js — the wind-down: as stars are tucked in, the scene dims and the
// sound quiets, always smoothly. Every value eases toward its target each frame,
// so there is never a sudden jump in light or volume.

import { TOTAL_SETTLES } from './puzzle.js';

export function createDimness() {
  return {
    settled: 0,
    darkness: 0, // 0 = opening light, 0.52 = near sleep
    quiet: 0, // 0 = full ambient tone, 1 = almost silent
    glow: 1, // notch glow fades as the room darkens
  };
}

// Targets for a given number of settled stars: linear, gentle, no steps.
export function dimnessTargets(settled) {
  const f = Math.min(1, settled / TOTAL_SETTLES);
  return {
    darkness: f * 0.52,
    quiet: f * 0.85,
    glow: 1 - f * 0.55,
  };
}

export function updateDimness(dimness, settled, dt) {
  const target = dimnessTargets(settled);
  dimness.settled = settled;
  const ease = Math.min(1, dt * 0.8); // about a second and a half to settle in
  dimness.darkness += (target.darkness - dimness.darkness) * ease;
  dimness.quiet += (target.quiet - dimness.quiet) * ease;
  dimness.glow += (target.glow - dimness.glow) * ease;
}

// Warm night-sky colours that stay readable as they darken.
export function skyColours(dimness) {
  const d = dimness.darkness;
  return {
    top: mixColour([58, 74, 110], [16, 20, 38], d),
    bottom: mixColour([146, 130, 158], [34, 32, 58], d),
    veil: `rgba(8, 10, 26, ${d.toFixed(3)})`,
  };
}

export function textColour(dimness) {
  // Text stays warm cream throughout; it only softens, never vanishes.
  const f = 1 - dimness.darkness * 0.45;
  const v = Math.round(238 * f + 12);
  return `rgb(${v}, ${Math.round(228 * f + 10)}, ${Math.round(205 * f + 10)})`;
}

function mixColour(a, b, f) {
  const c = a.map((v, i) => Math.round(v + (b[i] - v) * f));
  return `rgb(${c[0]}, ${c[1]}, ${c[2]})`;
}
