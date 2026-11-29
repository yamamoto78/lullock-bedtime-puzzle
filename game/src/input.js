// input.js — keyboard and mouse for the dial: arrow keys turn it slowly,
// Space or a click on the moon settles the star, dragging around the ring
// turns it by hand, M mutes, R begins again. Nothing fast, nothing hidden.

import { turnPuzzle, trySettleStar, nudgePuzzleTowardStar } from './puzzle.js';

export function attachInput(canvas, puzzle, sound, callbacks) {
  const state = { left: false, right: false, dragging: false, lastAngle: 0 };

  function pointerAngle(event) {
    const rect = canvas.getBoundingClientRect();
    const x = (event.clientX - rect.left) * (canvas.width / rect.width) - 640;
    const y = (event.clientY - rect.top) * (canvas.height / rect.height) - 400;
    return Math.atan2(y, x);
  }

  function distanceFromCentre(event) {
    const rect = canvas.getBoundingClientRect();
    const x = (event.clientX - rect.left) * (canvas.width / rect.width) - 640;
    const y = (event.clientY - rect.top) * (canvas.height / rect.height) - 400;
    return Math.hypot(x, y);
  }

  window.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft') { state.left = true; event.preventDefault(); }
    if (event.key === 'ArrowRight') { state.right = true; event.preventDefault(); }
    if (event.key === ' ') { callbacks.settle(); event.preventDefault(); }
    if (event.key === 'Enter') { callbacks.settle(); }
    if (event.key === 'm' || event.key === 'M') { callbacks.toggleMute(); }
    if (event.key === 'r' || event.key === 'R') { callbacks.restart(); }
  });
  window.addEventListener('keyup', (event) => {
    if (event.key === 'ArrowLeft') state.left = false;
    if (event.key === 'ArrowRight') state.right = false;
  });

  canvas.addEventListener('pointerdown', (event) => {
    callbacks.wakeSound();
    if (distanceFromCentre(event) < 110) {
      callbacks.settle(); // click the moon to settle the star
      return;
    }
    state.dragging = true;
    state.lastAngle = pointerAngle(event);
    canvas.setPointerCapture(event.pointerId);
  });
  canvas.addEventListener('pointermove', (event) => {
    if (!state.dragging) return;
    const angle = pointerAngle(event);
    let delta = angle - state.lastAngle;
    while (delta > Math.PI) delta -= Math.PI * 2;
    while (delta < -Math.PI) delta += Math.PI * 2;
    // Dragging turns the ring directly, but never faster than the gentle cap.
    puzzle.angle += Math.max(-0.03, Math.min(0.03, delta));
    puzzle.targetAngle = puzzle.angle;
    state.lastAngle = angle;
  });
  canvas.addEventListener('pointerup', () => { state.dragging = false; });
  canvas.addEventListener('dblclick', () => nudgePuzzleTowardStar(puzzle));

  return state;
}

// Called each frame: held arrow keys turn the ring at its gentle pace.
export function applyHeldKeys(state, puzzle, dt, onTick) {
  if (state.left && !state.right) { turnPuzzle(puzzle, -1, dt); onTick(); }
  else if (state.right && !state.left) { turnPuzzle(puzzle, 1, dt); onTick(); }
  else puzzle.velocity = 0;
}

export { trySettleStar };
