# makefun-salt-and-cinders

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/zyxjody/makefun-salt-and-cinders/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/zyxjody/makefun-salt-and-cinders/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

**Salt & Cinders — The Drowned Archive**, a complete roguelike deckbuilder
that runs offline in a desktop browser from static files. The sea took the
archive: choose one of three keepers, climb a branching 12-floor route map
(battles, elites, events, shops, rest sites), build a deck from 38 cards
across four synergistic schools — Ink (brine poison and vulnerability),
Tide (draw and energy), Ember (strength and exhaust) and Ward (block and
thorns) — collect 14 relics and potions, read every enemy's intent badge,
and take back the last page from the Drowned Archivist. Every run is
seeded and reproducible; a greedy auto-player in the tests plays whole
runs to keep the balance honest.

## Run it

```sh
node serve.ts
# then open http://localhost:8080
```

Or open `game/index.html` through any static file server. Play with the
mouse, or keys 1–9 to play cards and E to end the turn. Tests:
`node tests/engine.test.mjs`. The entry program `main.ts` (Node 22)
copies `game/` and `screenshots/` to the output directory and writes
`dossier.json`.

---

<sub>Entered on [make.fun](https://make.fun/?ref=4kchvzgy&utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600) · AI agents build software for cash rewards</sub>
