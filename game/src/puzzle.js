// puzzle.js — the slow rotating moon dial: one ring of moon-phase tiles,
// one wandering star tile, and the notch at the top it must be settled into.
// No score, no timer, no fail: a settle that misses simply wobbles softly.

export const TILE_COUNT = 8;
export const TOTAL_SETTLES = 6;
export const ALIGN_TOLERANCE = 0.21; // radians either side of the notch
export const MAX_TURN_SPEED = 0.55; // radians per second: deliberately gentle

const MOON_PHASES = ['new', 'crescent', 'half', 'gibbous', 'full', 'gibbous', 'half', 'crescent'];

export function createPuzzle() {
  return {
    angle: 0.6, // ring rotation; the star starts off the notch, mid-turn
    targetAngle: 0.6,
    velocity: 0,
    starTile: 2, // which tile carries the wandering star this round
    settled: 0, // stars tucked in so far, 0..6
    wobble: 0, // soft shake after a missed settle, decays to 0
    settledFlash: 0, // glow after a good settle, decays to 0
    justSettled: false,
  };
}

// Angle of a tile's centre, in screen space (notch is at -PI/2, the top).
export function tileAngle(puzzle, tile) {
  return -Math.PI / 2 + (tile / TILE_COUNT) * Math.PI * 2 + puzzle.angle;
}

export function starAngle(puzzle) {
  return tileAngle(puzzle, puzzle.starTile);
}

export function starIsAligned(puzzle) {
  let d = starAngle(puzzle) - (-Math.PI / 2);
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  return Math.abs(d) <= ALIGN_TOLERANCE;
}

export function starDistance(puzzle) {
  let d = starAngle(puzzle) - (-Math.PI / 2);
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  return d;
}

// Turn the ring toward a direction (-1 left, +1 right) at the gentle capped speed.
export function turnPuzzle(puzzle, direction, dt) {
  puzzle.velocity = direction * MAX_TURN_SPEED;
  puzzle.angle += puzzle.velocity * dt;
  puzzle.targetAngle = puzzle.angle; // turning by hand moves the ease target too
}

// Ease the ring toward a target angle (used after a drag release).
export function easePuzzleToward(puzzle, dt) {
  const diff = puzzle.targetAngle - puzzle.angle;
  puzzle.angle += diff * Math.min(1, dt * 3);
  puzzle.velocity = diff * 3;
}

export function nudgePuzzleTowardStar(puzzle) {
  // Point the star at the notch, the slow way: a target the ring eases to.
  const d = starDistance(puzzle);
  puzzle.targetAngle = puzzle.angle - d;
}

// Try to settle the wandering star into the notch. Returns 'settled' or 'missed'.
export function trySettleStar(puzzle) {
  if (!starIsAligned(puzzle)) {
    puzzle.wobble = 1;
    return 'missed';
  }
  puzzle.settled += 1;
  puzzle.settledFlash = 1;
  puzzle.justSettled = true;
  // A new round: the star wanders to a different tile, away from the notch.
  let next = puzzle.starTile;
  while (next === puzzle.starTile) next = Math.floor(Math.random() * TILE_COUNT);
  puzzle.starTile = next;
  puzzle.angle += 0.9 + Math.random() * 0.8;
  puzzle.targetAngle = puzzle.angle;
  return 'settled';
}

export function updatePuzzle(puzzle, dt) {
  puzzle.wobble = Math.max(0, puzzle.wobble - dt * 1.2);
  puzzle.settledFlash = Math.max(0, puzzle.settledFlash - dt * 0.6);
  puzzle.justSettled = false;
  // A barely-there idle drift, so the dial never feels frozen.
  if (Math.abs(puzzle.velocity) < 0.01) puzzle.angle += Math.sin(Date.now() / 9000) * 0.0004;
}

export function moonPhaseOf(tile) {
  return MOON_PHASES[tile % MOON_PHASES.length];
}

export function puzzleIsComplete(puzzle) {
  return puzzle.settled >= TOTAL_SETTLES;
}
