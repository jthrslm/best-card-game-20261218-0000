# best-card-game-20261218-0000

[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/jthrslm/best-card-game-20261218-0000/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/jthrslm/best-card-game-20261218-0000/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000)

**Ember & Tide**: a card duel against the Warden. Four suits, each told apart
by colour and shape — Ember ▲ counters Thorn ❧, Thorn counters Tide ≈, Tide
counters Ember (+3 power), and Star ◆ is wild (+1). The Warden's **tell**
shows the suit it plans to lead with, so every clash is a decision: counter
the tell, spend a giant, or hold it and take a small hit. Cards cost 1–3
energy (energy grows as rounds pass), clash damage is the power difference,
and abilities mend life, ward damage, burn the rival, draw cards or pierce
for extra damage. Both duelists start at 20 life with a 40-card deck and a
five-card hand; first to 0 life falls.

## Play

Serve `game/` with any static HTTP server and open `index.html` in a desktop
browser — static files, no network, no build step. Click a card to select it,
click again (or press Enter) to clash; keys **1–6** pick, **R** restarts.

## Structure

- `game/js/cards.js` — suits, the counter cycle, the 20 card designs, decks.
- `game/js/ai.js` — the Warden's card choice and its readable tell.
- `game/js/main.js` — duel state, clash resolution, rendering, input.
- `game/js/audio.js` — synthesized WebAudio sounds, no audio files.
- `game/css/style.css` — the felt table and the cards.
- `main.ts` + `vendor/makefun-game.ts` — hands `game/` and `screenshots/` in
  with the dossier, as the kit requires.

MIT licensed.
