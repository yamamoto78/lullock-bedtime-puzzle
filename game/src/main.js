// main.js — Lullock's bootstrap: one slow rotating puzzle that dims and
// quiets as its stars are tucked in, then closes on a breathing cue.
// No score, no timer, no fail state, no fast action.

import { createPuzzle, updatePuzzle, trySettleStar, puzzleIsComplete, easePuzzleToward } from './puzzle.js';
import { createDimness, updateDimness, dimnessTargets } from './dimness.js';
import { createSound, startAmbientSound, updateAmbientVolume, playSettleChime, playTurnTick } from './sound.js';
import { createBreath, startBreathing, updateBreath } from './breath.js';
import { drawScene } from './render.js';
import { attachInput, applyHeldKeys } from './input.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusLine = document.getElementById('status');

const puzzle = createPuzzle();
const dimness = createDimness();
const sound = createSound();
const breath = createBreath();

let lastTime = performance.now();
let lastTick = 0;
let announced = '';

// Screenshot states (?shot=start|mid|breath): the same states real play reaches,
// jumped to directly so the session's arc can be pictured honestly.
const shot = new URLSearchParams(window.location.search).get('shot');
if (shot === 'mid') {
  puzzle.settled = 3;
  puzzle.angle = 0.4;
  // The shot shows the settled dimness, not the first second of easing into it.
  Object.assign(dimness, dimnessTargets(3));
} else if (shot === 'breath') {
  puzzle.settled = 6;
  Object.assign(dimness, dimnessTargets(6));
  startBreathing(breath);
  breath.phaseTime = 2; // mid-inhale: the circle half grown, "Breathe in…" showing
}

function announce(text) {
  if (text !== announced) {
    announced = text;
    statusLine.textContent = text;
  }
}

function settleStar() {
  if (breath.active) return;
  startAmbientSound(sound);
  const result = trySettleStar(puzzle);
  if (result === 'settled') {
    playSettleChime(sound, dimness.quiet);
    if (puzzleIsComplete(puzzle)) {
      startBreathing(breath);
      announce('All six stars tucked in. Now breathe: in for four, out for six.');
    } else {
      announce(`${puzzle.settled} of 6 stars tucked in. The room dims a little, the sound quiets a little.`);
    }
  } else {
    announce('Not quite in the notch yet. Turn the dial a little more, slowly.');
  }
}

function restartSession() {
  const fresh = createPuzzle();
  Object.assign(puzzle, fresh);
  breath.active = false;
  breath.done = false;
  announce('A new quiet session. Turn the dial until the golden star rests in the notch.');
}

const inputState = attachInput(canvas, puzzle, sound, {
  settle: settleStar,
  wakeSound: () => startAmbientSound(sound),
  toggleMute: () => { sound.muted = !sound.muted; },
  restart: restartSession,
});

function frame(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;

  if (!breath.active) {
    applyHeldKeys(inputState, puzzle, dt, () => {
      if (now - lastTick > 450) { lastTick = now; playTurnTick(sound, dimness.quiet); }
    });
    // No key held and not dragging: ease the ring toward its nudge target,
    // so a double-click's slow drift actually arrives at the notch.
    if (!inputState.left && !inputState.right && !inputState.dragging) easePuzzleToward(puzzle, dt);
    updatePuzzle(puzzle, dt);
    updateDimness(dimness, puzzle.settled, dt);
    updateAmbientVolume(sound, dimness.quiet);
    if (puzzle.settled === 0) announce('Turn the dial until the golden star rests in the notch, then press Space to settle it.');
  } else {
    updateBreath(breath, dt);
    updateDimness(dimness, 6, dt);
    updateAmbientVolume(sound, dimness.quiet);
  }

  drawScene(ctx, puzzle, dimness, breath, sound, now);
  requestAnimationFrame(frame);
}

// For honest playtesting from a console or a script: the live session state.
window.__lullock = { puzzle, dimness, breath, sound, settleStar, restartSession };

requestAnimationFrame(frame);
