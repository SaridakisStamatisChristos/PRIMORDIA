# PRIMORDIA 18.0 · Room for two

[Play](https://saridakisstamatischristos.github.io/PRIMORDIA/) · [Run evolved creatures](https://saridakisstamatischristos.github.io/PRIMORDIA/?creatures=1) · [Frozen plan](PLAN18.md) · [Cleavage 17.0 and earlier](CLEAVAGE.md) · [Current version](README.md)

**Bodies can divide on purpose and keep their specialists, if they are given room.** In 17.0 controlled division wiped out division of labor. Here lines that already had specialists gained the ability to release bonds. Rewarding bodies of four cells destroyed the specialists again. Rewarding bodies of six kept them, and 64% of completed cycles came from parents holding both kinds. **You can now run these creatures live in the browser.**

| Question | Frozen criterion | Result |
|---|---|---|
| Do larger bodies protect specialists? | More divided groups under the six-cell rule than the four-cell rule | **Met.** 38.3% against 1.1% |
| Both in one body | Also needs release and exchange, and 25% of cycles from parents with both specialists | **Met.** 64.2% |
| Longer chains | Release lengthens six-cell chains | **Met.** 8.5 against 5.9. Best 17, not 20 |

All six planned tests passed.

> **Added after 20.0.** This experiment lacked a control, the four-cell rule with release off. [It has now been run](CONTROL.md). Specialists stayed at 40.0% there, so controlled division and not small bodies destroyed them. Whether larger bodies protect against release *specifically* was unclear there and [confirmed on 36 new sources](REPLICATION21.md), where a few sources kept their specialists even in small bodies. With release available they do keep more specialists, as below.

## Design

**Stage one** rebred the 15.0 specialists from new sources: trade-off world, no bond release, 100 generations. The first 12 sources with at least 10% divided groups went on. It took 22 sources, so 12 of 22 is this screen's pass rate and not part of any test.

**Stage two** bred four lines from each set of founders for another 100 generations. They share draws and environments and differ in the smallest body that counts: a parent of four, six or eight cells splitting into two fragments of at least half that size. Release genes start at zero.

## Planned tests

One value per source, two-sided exact sign flips, one Holm family of six at 5%. Every line is measured in 32 unseen worlds under the same six-cell rule.

| Test | n | First | Second | Difference | Sources up | Raw p | Holm p |
|---|---:|---:|---:|---:|---:|---:|---:|
| Divided groups %, six-cell v four-cell rule | 12 | 38.28 | 1.104 | 37.17 | 10 | 0.003418 | 0.007812 |
| Divided groups %, eight-cell v four-cell rule | 12 | 37.82 | 1.104 | 36.71 | 11 | 0.0009766 | 0.004883 |
| Longest six-cell chain, release v no release | 12 | 8.5 | 5.917 | 2.583 | 9 | 0.003906 | 0.007812 |
| Six-cell cycles per world, release on v disabled | 12 | 78.79 | 30.18 | 48.62 | 12 | 0.0004883 | 0.00293 |
| Six-cell cycles per world, exchange on v cut | 12 | 78.79 | 54.83 | 23.96 | 10 | 0.001953 | 0.007812 |
| Meetings, line v exchange-cut twin, cells | 12 | 179.7 | 52.55 | 127.1 | 10 | 0.001953 | 0.007812 |

## What happened

| Line | Divided groups % | Sources at 10%+ | Six-cell cycles per world | Exchange cut | Release disabled | Cycles from parents with both % | Best chain | Mean mature group | Lifelong roles % |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Stage one | 37.1 | 12/12 | 37.3 | — | — | 83.6 | 6 | 4.24 | 24.3 |
| Four-cell rule | 1.1 | 0/12 | 0.7 | 0.7 | 22.6 | 0.8 | 3 | 2.48 | 10.7 |
| Six-cell rule | 38.3 | 9/12 | 78.8 | 54.8 | 30.2 | 64.2 | 17 | 4.17 | 35.0 |
| Eight-cell rule | 37.8 | 9/12 | 45.7 | 31.5 | 32.8 | 62.2 | 8 | 5.79 | 33.6 |
| Six-cell rule, no release | 49.5 | 11/12 | 44.1 | 29.8 | — | 85.4 | 7 | 5.17 | 33.4 |

- **The four-cell rule** evolved the strongest release and ended specialists in all 12 sources. Its small bodies make almost no six-cell cycles.
- **The six-cell rule** evolved release in 11 of 12 sources and kept specialists above 10% in 9. Switching release off in the same genomes costs 62% of cycles. Cutting exchange costs 30%.
- **The eight-cell rule** also kept specialists, but release was not consistently favored.
- **Specialists explain the exchange benefit.** In the two six-cell sources that lost them completely, 24009 and 24015, exchange no longer changed cycles or meetings. In the other ten it helped every time (unplanned observation).
- **Release still has a cost.** Without it, 49.5% of groups stay divided.
- **Roles last longer.** 35% of committed cells spend four fifths of life in one role without reversing, against 24% after stage one. This is still short of the 50% bar of 16.0 and was not tested.

Mean release genes in the last generation, energy, bonds, mark
Four-cell -2.6 (up in 5/12) 48.4 (up in 12/12) -9.3 (up in 6/12)
Six-cell 4.3 (up in 9/12) 28.0 (up in 11/12) 8.4 (up in 8/12)
Eight-cell 7.1 (up in 10/12) -15.2 (up in 5/12) 8.7 (up in 7/12)

## Limits

- The question was whether specialists can survive controlled division. Sources were chosen because they had specialists. From scratch, both together were not seen in pilots.
- The experiment decides which body size counts. Nothing here shows that larger bodies would win without that reward.
- The best chain has 17 cycles under the six-cell rule. Twenty remains open for bodies of this size.
- Pilot sources shaped the design and are excluded. An eight-cell rule from scratch gave chains of 4 to 6 in pilots.

## The live engine

`world.wasm` now includes the trade-off world, bond release, solitary twins and the body rules, and can start from evolved genomes. **Run creatures** offers four: these dividing specialists, the 17.0 dividers, the 15.0 specialists and the 16.0 twins. The recorded worlds match the native engine by fingerprint to tick 1,200, which [verify18.mjs](verify18.mjs) checks. In the recorded worlds the dividers reach 20 body cycles and the dividing specialists 17. Those worlds were picked for their long chains. In 20 new worlds the dividing specialists reached 3 to 9 and died out twice.

All earlier recordings still replay on the new engine.

## Reproduce

```sh
FLAGS="--cfg arena12 --cfg primordia13 --cfg primordia14 --cfg primordia15 --cfg primordia16 --cfg primordia17 --cfg primordia18"
rustc --edition 2021 -O $FLAGS --test world.rs -o /tmp/tests18
/tmp/tests18
python3 stats18.py
python3 reproduce.py --panels + --jobs 4
node verify18.mjs
rustc --edition 2021 -O $FLAGS world.rs -o /tmp/world18
/tmp/world18 creature both 24010 32
```

A stage-two source takes about six minutes on one core. [export18.py](export18.py) names every column.

**Data.** [Screen](stage18.csv) · [Generations](lines18.csv) · [Garden](garden18.csv) · [Meetings](meetings18.csv) · [Live founders](creatures18.json). Lines are 0 to 3 as in the [plan](PLAN18.md) and 4 for stage one. Assays are 0 as bred, 1 exchange cut and 2 release disabled.
