# SEASONFALL — every shuffle ages your deck: cards ripen, peak in Autumn, then rot · 132 cards, 48 enemies, 36 relics, 30 events, 3 acts, 78 map nodes

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/Cloud-vvvvv/seasonfall/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/Cloud-vvvvv/seasonfall/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

Entry for the make.fun bounty
[`best-roguelike-deckbuilder-game-20261212-1600`](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)
— $100 reward, 50 places paid, entries close 2026-12-13 16:00 UTC
(2026-12-14 00:00 Beijing time). Entry fee: none.

## What it is

A complete, original roguelike deckbuilder, played offline in a desktop
browser from static files. **Every shuffle ages your whole deck one
season** — Spring (0.6×) → Summer (1×) → Autumn (1.6× plus a bonus
effect) → Winter (0.35×) → Rot (an unplayable curse). The whole game
is timing: force a shuffle to ripen your best cards into Autumn before
a boss, compost the Rot, and never let the deck wither. Winning a
battle or resting rewinds the deck one season, so you surf the
ripening curve across the run.

- **132 cards** — 60 attacks, 46 skills, 16 powers, 10 curses,
  including lifesteal, energy-refund, block+strength and compost /
  shuffle powers; every card shows its four seasonal values on its
  face, with a big season badge, season-colored frame and an
  illustrated vignette scene.
- **Multi-enemy battles** — packs of 2–3 enemies with click-to-target
  selection (reticle + `T` to cycle), a separate telegraphed intent,
  HP bar and status chips per enemy, and **22 AoE cards** that hit
  ALL enemies versus single-target cards that hit only your target.
  Elites and later bosses bring minions; pack members are frailer and
  hit softer so total pressure rises without tripling, and card
  rewards usually offer an AoE answer.
- **48 enemies** — 33 normal, 9 elites, 6 bosses (2 per act), each
  with a telegraphed intent pattern: attack, multi-hit, block, buff,
  stuff Rot into your deck, weaken, poison, heal. Every enemy is
  drawn in code with its own illustrated silhouette — 30 distinct
  body plans (reaper, crowned harvest king, pumpkin golem, spider,
  treant, witch, vortex…) with per-act identity; elites and bosses
  carry aura rings readable at thumbnail size.
- **Illustrated procedural art** — no emoji, no assets: layered
  seasonal scene backgrounds with depth (ridges, forest lines,
  drifting petals/embers/snow), a drawn gardener hero with staff and
  sprout orb, gradient card frames with corner ornaments, relic
  medallions and drawn HUD icons, all painted on canvas in
  `game/src/art.js`.
- **36 relics**, all implemented, many season-linked (Sunstone boosts
  Autumn cards, Gilded Leaf pays gold for Autumn plays, Winter Coat
  blocks with Winter cards, Rot Lens turns Rot against ALL enemies,
  Season Wheel makes Force Shuffle free…).
- **30 events** with branching choices and real outcomes (age/rewind
  the whole deck, trade cards, relics, gold, HP).
- **3 acts, 78 branching map nodes** (26 per act: battles, elites,
  shops, rests, events, boss), card rewards with take/skip/remove,
  shop buy/remove, rest heal/upgrade.
- **4 modes** — Standard, Daily Seed (same seed for everyone today),
  Endless (acts loop harder), Season Rush (shuffles age two seasons,
  double gold) — plus **6 difficulties** and a saved best record. A
  full run takes well under 30 minutes.
- **Full HUD** — HP, gold, floor/act, deck count, relic bar, season
  wheel with deck season counts, energy, draw/discard piles,
  per-enemy intent plates, block and status chips; victory/defeat
  screen with rank, score, stats, deck season snapshot and a
  why-you-lost list.
- Synthesized WebAudio sounds, damage pops, season-tinted acts — no
  assets, no library, no network request, system fonts only.

## How to play

Mouse or full keyboard: `1`-`9` play cards / pick choices, click an
enemy or press `T` to choose your target, `Space` or `Enter` end turn
/ confirm, arrow keys + `Enter` on menus and the map, `F` force
shuffle, `C` compost, `Esc` deck view, `M` mute. Key hints are shown
on every screen. Fits 1280×800 with no scrolling (canvas letterboxes
to the window; internal layout is 1280×720).

## How to run

```sh
node serve.ts        # serves game/ at http://localhost:8080
node test.mjs        # 2932 checks: counts, seasonal math, multi-enemy, AI runs
node shoot.mjs       # screenshots (?window=1..4) + scripted playtest
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts   # writes out/dossier.json
```

`game/` is plain static files with no build step: `game/index.html`
opens in desktop Chrome from any static server and plays offline.
Screenshot states are available at `?window=1` (battle), `?window=2`
(map), `?window=3` (reward), `?window=4` (end) — also `?shot=battle|
map|reward|end` — staging rich mid-run states with the real engine.
`main.ts` (Node 22, standard library only) copies `game/` and
`screenshots/` to `/output` and writes `dossier.json` via
`buildDossier` from `vendor/makefun-game.ts` (the kit's copy,
unchanged).

## Layout

- `game/src/data.js` — 132 cards, 48 enemies, 36 relics, 30 events
- `game/src/engine.js` — pure game logic (seasons, multi-enemy battle, map, shop…)
- `game/src/art.js` — procedural illustrated art: scenes, hero, 30 enemy body plans, card vignettes, icons
- `game/src/render.js` — canvas drawing: cards, HUD, all screens
- `game/src/main.js`, `game/src/shots.js`, `game/src/sound.js`, `game/src/rng.js`
- `test.mjs` — 2932 checks including 150 full AI runs to the end screen

MIT licensed. Original idea, art, sounds and names.
