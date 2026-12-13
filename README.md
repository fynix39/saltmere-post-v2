# Saltmere Post v2 — Tide · Retain · Combo · Soak

[![make.fun bounty](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/fynix39/saltmere-post-v2/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/fynix39/saltmere-post-v2/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)

The sea took Saltmere, but the mail must go through. **Mara Quill**, the last
postwoman, crosses nine depths of drowned causeway to deliver one final letter
to the Drowned Postmaster. A complete roguelike deckbuilder in the browser —
no build step, no network, every pixel drawn in code.

## The three engines

- **🌊 Tide** — the sea alternates High/Low every turn. High Tide surges your
  attacks (Tide Hook, Storm Lantern); Low Tide makes Block hold (Breakwater,
  Dry Boots). Undertow and King Tide let you drag the sea where you want it.
- **🖋 Soak** — ink-soaked foes drip damage every turn and feed your draw
  (Wax Seal → Spilled Inkpot → Read Receipt). Foes answer with Soggy Letters
  stuffed into your discard pile.
- **🔥 Combo + Retain** — every card played arms the finishers (Drowned Bell
  tolls +4 per card). Retain cards (Held Letter, Second Post, Return to
  Sender) stay in hand and grow until the perfect turn.

## What's inside

- **22 cards** (attack / skill / power, three rarities, all upgradeable) and
  **9 relics**, each bending one engine
- **7 foe types** with readable intent cycles (attack ×N, block, +Strength,
  Soggy debuff), an **elite** (Admiral of the Ebb) and a **3-phase boss**
  (the Drowned Postmaster: Sorting → Dead Letters → Final Post)
- **Branching 9-row map** — fight / elite / rest (heal or upgrade) / shop
  (cards, relic, prune, tea) / story events, boss at the Drowned Post Office
- Reward draft 1-of-3 or skip, seeded runs (`?seed=anything`), a greedy
  autopilot (`?auto=play`, plus `?auto=cover|map|reward|boss` screenshot
  staging), WebAudio paper-and-sea SFX with a harbour-bell loop, keyboard
  play (1–9 to play a card, Space to end turn)

## Run it

Serve `game/` with any static server and open it, e.g.:

```sh
python3 -m http.server -d game 8000   # then http://localhost:8000/?seed=salt-418
```

For the make.fun entry dossier: `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts`

## Layout

One job per file under `game/src/`: `rng.js` (seeded RNG), `cards.js`,
`enemies.js` (intent cycles), `relics.js`, `mapgen.js`, `combat.js` (zones,
Tide clock, Soak ticks), `run.js` (map traversal, rewards, shop, events),
`render.js`, `art.js` (all SVG drawn in code), `audio.js`, `autopilot.js`,
`main.js` (browser wiring). `vendor/makefun-game.ts` is the unmodified kit
library used by `main.ts` to build `dossier.json`.

Built for the [make.fun roguelike deckbuilder bounty](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600).
MIT licensed — see [LICENSE](LICENSE).
