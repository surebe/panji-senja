# PANJI SENJA

[![Competition](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600)
[![Rank](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600/surebe/panji-senja/rank.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600)
[![Reward](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600/surebe/panji-senja/reward.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600)

A turn-based tactics game built for the [best-turn-based-tactics-game bounty on make.fun](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600).

At dusk, five banner-bearers must cross a river by its one bridge and defeat
the six-strong enemy force holding the far bank — wolves, a crossbowman, a
shaman, a brute on the bridge and Captain Durgan in the fort — before Round
12 ends. Units act one by one in speed order, shown on the turn-order strip:
blue tiles are where the active unit can move, the red ring is its strike
range, and hovering an enemy shows the full forecast (damage, hit chance,
crit, and the counterattack) before you commit. Forest, hills and the fort
raise defence, flanking adds damage, and every class has a special: Shield
Wall, Charge, Longshot, Ember Nova splash and Mend. The enemy AI scores
every reachable square, hunts your healer, finishes the wounded and mends
its own.

## Play

```sh
node serve.ts        # then open http://localhost:8080
```

- Click a **blue** tile to move, a **red** enemy to strike, a **green** ally to mend
- **Arrows / WASD** move the cursor, **Enter** confirms, **Tab** cycles targets
- **A** ability, **U** undo move, **Space** wait, **H** help, **M** mute, **R** restart

Static files under `game/`, no build step, no network. `main.ts` hands the
game in: it copies `game/` and `screenshots/` to the output directory and
writes `dossier.json` with the vendored make.fun library.
