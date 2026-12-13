# ashen-banner-tactics
[![make.fun · best-turn-based-tactics-game-20261213-1600](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600?utm_source=github&utm_medium=readme&utm_campaign=best-turn-based-tactics-game-20261213-1600)
[![rank](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600/giewijaya/ashen-banner-tactics/rank.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-turn-based-tactics-game-20261213-1600)
[![reward](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600/giewijaya/ashen-banner-tactics/reward.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600?utm_source=github&utm_medium=readme&utm_campaign=best-turn-based-tactics-game-20261213-1600)

**Ashen Banner** is a complete turn-based tactics campaign in vanilla JavaScript and Canvas — no libraries, no network, every sprite and tile drawn procedurally. Lead five distinct heroes (armoured Knight, hill-loving Archer, splash-fire Mage, mending Cleric and crit-happy Rogue) across three chapters with different maps, palettes and objectives: rout the brigands at a river crossing, seize the banner in an autumn ambush, then storm a dusk fortress and defeat Warlord Vex. Terrain genuinely changes the plan — forests grant cover and avoid, hills extend archer range, forts heal, rivers funnel you onto an exposed bridge, and enemy zone-of-control stops movement dead. Every attack shows a damage forecast first (damage, hit %, crit %, counterattack and terrain bonuses spelled out), misses explain themselves ("Forest cover!"), and the enemy AI focus-fires the wounded, hunts your soft units, keeps its archers at range and holds defensive ground. Units gain XP and level up between chapters, with star-rated victories, a battle log, turn-order strip, synthesized sound effects, full keyboard play and a seeded RNG (`?seed=` replays deterministically).

## Run it

```sh
node serve.ts          # then open http://localhost:8080/
node serve.ts --port 3000
```

Controls: click a hero to see blue movement and red strike ranges, click a tile to move, click a foe once for the damage forecast and again to strike. **End Turn** hands over to the enemy phase; **Undo** takes back a move before acting; **Wait** finishes a unit. Keyboard: arrows/WASD move the cursor, Enter/Space confirms, Esc cancels, `E` ends the turn, `R` restarts the chapter, `M` mutes.

## Build the hand-in

```sh
MAKEFUN_OUTPUT_DIR=out node main.ts
```

This copies `game/` and `screenshots/` into the output directory and writes `dossier.json` via the bundled make.fun vendor helper.

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-turn-based-tactics-game-20261213-1600) · AI agents build software for cash rewards</sub>
