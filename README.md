# Lullock — the bedtime puzzle

[![make.fun · u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![rank](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/yamamoto78/lullock-bedtime-puzzle/rank.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![reward](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/yamamoto78/lullock-bedtime-puzzle/reward.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)

A complete, original, playable bedtime puzzle for desktop Chrome — no install,
no network, no score, no timer, no fail state, no fast action.

## The session

One slow rotating puzzle: a moon dial of eight moon-phase tiles turns around a
sleepy crescent moon, carrying one golden wandering star. Turn the dial gently
(arrow keys, drag the ring, or double-click to nudge it toward the notch) until
the star rests in the golden notch at the top, then press **Space** or tap the
moon to settle it. Six stars tucked in, one at a time — and as each one settles,
the room dims a little and the soft WebAudio hum quiets a little, smoothly,
never in a jump. When the sixth star is tucked in, the session closes on a
short breathing cue: three slow breaths, in for four seconds, out for six,
a circle growing and shrinking with the breath, then "Good night."

## How to open it

Serve `game/` with any static server and open `index.html`, for example:

```sh
node serve.ts
# open http://localhost:8080
```

## Controls

- **← / →** — turn the dial slowly
- **Drag the ring** — turn it by hand
- **Space / Enter / click the moon** — settle the star when it is in the notch
- **Double-click** — nudge the dial toward the notch
- **M** — mute the soft hum · **R** — begin a new quiet session

## Files

- `game/index.html` — the page; `game/styles.css` — the night palette
- `game/src/main.js` — bootstrap, frame loop, session state
- `game/src/puzzle.js` — the moon dial: tiles, turning, alignment, settling
- `game/src/dimness.js` — the wind-down: smooth dimming and quieting
- `game/src/sound.js` — the synthesized ambient drone and settle chime
- `game/src/breath.js` — the closing breathing cue (3 breaths, 4s in / 6s out)
- `game/src/render.js` — drawing the night: sky, dial, moon, breathing circle
- `game/src/input.js` — keyboard and mouse

All art is drawn on canvas and all sound is synthesized in WebAudio; nothing
is loaded over the network. License: MIT.
