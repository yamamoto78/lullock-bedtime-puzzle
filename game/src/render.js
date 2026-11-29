// render.js — drawing the night: sky, stars, hills, the moon dial with its
// eight moon-phase tiles and the wandering star, the notch, the tucked-in
// stars, and the closing breathing circle. All art is drawn, nothing loaded.

import { TILE_COUNT, tileAngle, moonPhaseOf, starDistance, TOTAL_SETTLES } from './puzzle.js';
import { skyColours, textColour } from './dimness.js';
import { breathProgress, breathLine, breathCountLine } from './breath.js';

const CENTRE_X = 640;
const CENTRE_Y = 420;
const RING_RADIUS = 205;
const TILE_RADIUS = 48;

function mulberry32(seed) {
  let a = seed;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const SKY_STARS = (() => {
  const rand = mulberry32(20261129);
  return Array.from({ length: 90 }, () => ({
    x: rand() * 1280,
    y: rand() * 560,
    r: 0.8 + rand() * 1.8,
    twinkle: rand() * Math.PI * 2,
  }));
})();

export function drawScene(ctx, puzzle, dimness, breath, sound, time) {
  const sky = skyColours(dimness);
  const ink = textColour(dimness);

  // Night sky.
  const gradient = ctx.createLinearGradient(0, 0, 0, 800);
  gradient.addColorStop(0, sky.top);
  gradient.addColorStop(1, sky.bottom);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 1280, 800);

  drawSkyStars(ctx, dimness, time);
  drawHills(ctx, dimness);

  if (breath.active) {
    drawBreathingScreen(ctx, breath, dimness, ink, time);
  } else {
    drawDial(ctx, puzzle, dimness, ink, time);
    drawProgressStars(ctx, puzzle, dimness, ink);
    drawGuidance(ctx, puzzle, dimness, ink, sound);
  }

  // The dimming veil: the whole scene darkens smoothly as stars are tucked in.
  ctx.fillStyle = sky.veil;
  ctx.fillRect(0, 0, 1280, 800);
}

function drawSkyStars(ctx, dimness, time) {
  for (const star of SKY_STARS) {
    const alpha = (0.35 + 0.4 * Math.abs(Math.sin(time / 1400 + star.twinkle))) * (0.6 + dimness.darkness);
    ctx.globalAlpha = Math.min(1, alpha);
    ctx.fillStyle = '#f5edd8';
    ctx.beginPath();
    ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawHills(ctx, dimness) {
  ctx.fillStyle = `rgba(24, 30, 52, ${0.55 + dimness.darkness * 0.3})`;
  ctx.beginPath();
  ctx.moveTo(0, 800);
  ctx.lineTo(0, 690);
  ctx.quadraticCurveTo(320, 620, 640, 685);
  ctx.quadraticCurveTo(960, 745, 1280, 665);
  ctx.lineTo(1280, 800);
  ctx.closePath();
  ctx.fill();
}

function drawDial(ctx, puzzle, dimness, ink, time) {
  const wobble = puzzle.wobble * Math.sin(time / 40) * 4;

  // Title and the calm instruction, large enough to read when shrunk.
  ctx.textAlign = 'left';
  ctx.fillStyle = ink;
  ctx.font = '600 54px Georgia, serif';
  ctx.fillText('Lullock', 64, 92);
  ctx.font = 'italic 26px Georgia, serif';
  ctx.globalAlpha = 0.85;
  ctx.fillText('the bedtime puzzle — turn slowly, settle softly', 64, 132);
  ctx.globalAlpha = 1;

  // The notch at the top: a soft golden cradle the star must rest in.
  const notchGlow = 0.5 + 0.3 * Math.sin(time / 700);
  ctx.save();
  ctx.translate(CENTRE_X, CENTRE_Y - RING_RADIUS);
  ctx.globalAlpha = dimness.glow * notchGlow;
  ctx.fillStyle = '#e8c87a';
  ctx.beginPath();
  ctx.arc(0, 0, 66, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#2c3350';
  ctx.beginPath();
  ctx.arc(0, 0, 54, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // The ring itself.
  ctx.strokeStyle = `rgba(232, 200, 122, ${0.35 + dimness.glow * 0.3})`;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(CENTRE_X, CENTRE_Y, RING_RADIUS, 0, Math.PI * 2);
  ctx.stroke();

  // The eight moon-phase tiles.
  for (let tile = 0; tile < TILE_COUNT; tile++) {
    const angle = tileAngle(puzzle, tile);
    const x = CENTRE_X + Math.cos(angle) * RING_RADIUS + wobble;
    const y = CENTRE_Y + Math.sin(angle) * RING_RADIUS;
    const isStar = tile === puzzle.starTile;
    drawMoonTile(ctx, x, y, moonPhaseOf(tile), isStar, dimness, time, tile);
  }

  // The notch label sits above the ring, where no tile ever covers it.
  ctx.fillStyle = '#e8c87a';
  ctx.font = '22px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.globalAlpha = 0.9 * dimness.glow + 0.1;
  ctx.fillText('▼  notch', CENTRE_X, CENTRE_Y - RING_RADIUS - 82);
  ctx.globalAlpha = 1;

  // The crescent moon at the centre: click it (or press Space) to settle.
  drawCentreMoon(ctx, puzzle, dimness, time);

  // How close the wandering star is: a gentle hint, never a warning.
  const distance = Math.abs(starDistance(puzzle));
  ctx.textAlign = 'center';
  ctx.fillStyle = ink;
  ctx.font = '26px Georgia, serif';
  const hint = distance <= 0.21
    ? 'The star is in the notch — press Space, or tap the moon, to settle it'
    : distance <= 0.9
      ? 'Nearly there… keep turning, slowly'
      : 'Turn the dial until the golden star rests in the notch';
  ctx.globalAlpha = 0.9;
  ctx.fillText(hint, CENTRE_X, 700);
  ctx.globalAlpha = 1;
}

function drawMoonTile(ctx, x, y, phase, isStar, dimness, time, tile) {
  ctx.save();
  ctx.translate(x, y);
  // Tile disc: warm stone, softer as the room darkens.
  ctx.fillStyle = isStar ? '#f2d98c' : `rgba(214, 204, 178, ${0.92 - dimness.darkness * 0.25})`;
  ctx.beginPath();
  ctx.arc(0, 0, TILE_RADIUS, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(90, 82, 110, 0.5)';
  ctx.lineWidth = 2;
  ctx.stroke();

  // The moon phase, drawn as a disc with its shadow.
  const phaseShade = { new: 0.85, crescent: 0.6, half: 0.35, gibbous: 0.15, full: 0 }[phase];
  ctx.fillStyle = '#efe6c8';
  ctx.beginPath();
  ctx.arc(0, 0, 26, 0, Math.PI * 2);
  ctx.fill();
  if (phaseShade > 0) {
    ctx.fillStyle = `rgba(44, 51, 80, ${phaseShade})`;
    ctx.beginPath();
    ctx.arc(phase === 'crescent' || phase === 'gibbous' ? 10 : 0, 0, 26, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#5a526e';
  ctx.font = '15px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(phase, 0, 40);

  if (isStar) {
    // The wandering star: a golden five-point star, gently pulsing.
    const pulse = 1 + 0.08 * Math.sin(time / 500);
    drawStar(ctx, 0, -2, 20 * pulse, '#b8860b', '#ffd97a');
    ctx.fillStyle = '#6b5312';
    ctx.font = 'bold 13px Georgia, serif';
    ctx.fillText('wanderer', 0, 40);
  }
  ctx.restore();
}

function drawStar(ctx, x, y, r, stroke, fill) {
  ctx.save();
  ctx.translate(x, y);
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const radius = i % 2 === 0 ? r : r * 0.45;
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const px = Math.cos(a) * radius;
    const py = Math.sin(a) * radius;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = stroke;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.restore();
}

function drawCentreMoon(ctx, puzzle, dimness, time) {
  ctx.save();
  ctx.translate(CENTRE_X, CENTRE_Y);
  const glow = 0.25 + dimness.glow * 0.2 + puzzle.settledFlash * 0.5;
  ctx.globalAlpha = glow;
  ctx.fillStyle = '#f2e3b0';
  ctx.beginPath();
  ctx.arc(0, 0, 92, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
  // Crescent: a warm disc with a night-coloured bite taken out of it.
  ctx.fillStyle = '#f6eec9';
  ctx.beginPath();
  ctx.arc(0, 0, 68, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2c3350';
  ctx.beginPath();
  ctx.arc(26, -12, 58, 0, Math.PI * 2);
  ctx.fill();
  // Sleepy closed eye on the moon.
  ctx.strokeStyle = '#5a526e';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(-14, 6, 12, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
  ctx.fillStyle = '#5a526e';
  ctx.font = '20px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('settle', 0, 96);
  ctx.restore();
}

function drawProgressStars(ctx, puzzle, dimness, ink) {
  // Six small stars along the bottom: each one lights as a star is tucked in.
  ctx.textAlign = 'left';
  ctx.fillStyle = ink;
  ctx.font = '24px Georgia, serif';
  ctx.globalAlpha = 0.9;
  ctx.fillText(`${puzzle.settled} of ${TOTAL_SETTLES} stars tucked in`, 64, 748);
  ctx.globalAlpha = 1;
  for (let i = 0; i < TOTAL_SETTLES; i++) {
    const x = 430 + i * 44;
    const lit = i < puzzle.settled;
    drawStar(ctx, x, 740, 14, lit ? '#b8860b' : 'rgba(180, 170, 150, 0.5)', lit ? '#ffd97a' : 'rgba(120, 115, 100, 0.35)');
  }
  // The wind-down, named plainly so the dimming reads at a glance.
  const dimWord = dimness.darkness < 0.12 ? 'The room is still bright' : dimness.darkness < 0.32 ? 'The room is dimming, the sound is quieting' : 'The room is nearly dark — almost time to rest';
  ctx.textAlign = 'right';
  ctx.font = 'italic 22px Georgia, serif';
  ctx.globalAlpha = 0.85;
  ctx.fillText(dimWord, 1216, 748);
  ctx.globalAlpha = 1;
  ctx.textAlign = 'left';
  ctx.font = '20px Georgia, serif';
  ctx.globalAlpha = 0.75;
  ctx.fillText('← → turn slowly · Space settle · drag the ring · M sound · R begin again', 64, 782);
  ctx.globalAlpha = 1;
}

function drawGuidance(ctx, puzzle, dimness, ink, sound) {
  // A small sound note, top right: the quiet is part of the game.
  ctx.textAlign = 'right';
  ctx.fillStyle = ink;
  ctx.font = '20px Georgia, serif';
  ctx.globalAlpha = 0.8;
  ctx.fillText(sound.muted ? 'Sound: off (M)' : 'Sound: soft hum, growing quieter (M)', 1216, 92);
  ctx.globalAlpha = 1;
}

function drawBreathingScreen(ctx, breath, dimness, ink, time) {
  const progress = breathProgress(breath);
  const radius = breath.phase === 'in' ? 90 + progress * 130 : 220 - progress * 130;
  const cx = 640;
  const cy = 380;

  ctx.textAlign = 'center';
  ctx.fillStyle = ink;
  ctx.font = '600 54px Georgia, serif';
  ctx.fillText('Lullock', cx, 92);
  ctx.font = 'italic 26px Georgia, serif';
  ctx.globalAlpha = 0.85;
  ctx.fillText('the stars are tucked in — now, breathe', cx, 132);
  ctx.globalAlpha = 1;

  // The breathing circle: grows as you breathe in, shrinks as you breathe out.
  const breatheGlow = 0.18 + 0.1 * Math.sin(time / 600);
  ctx.globalAlpha = breatheGlow;
  ctx.fillStyle = '#e8c87a';
  ctx.beginPath();
  ctx.arc(cx, cy, radius + 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.fillStyle = 'rgba(246, 238, 201, 0.92)';
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#5a526e';
  ctx.font = '44px Georgia, serif';
  ctx.fillText(breathLine(breath), cx, cy + 16);

  ctx.fillStyle = ink;
  ctx.font = '28px Georgia, serif';
  ctx.fillText(breathCountLine(breath), cx, 660);
  ctx.font = 'italic 24px Georgia, serif';
  ctx.globalAlpha = 0.85;
  ctx.fillText(breath.done ? 'Press R to begin again, whenever you like' : 'In for four… out for six… nothing to win, nothing to lose', cx, 700);
  ctx.globalAlpha = 1;
}
