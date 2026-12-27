# PRIMORDIA 20.0 · The missing control

[Frozen plan](PLAN20.md) · [Room for two 18.0](ROOM.md) · [Current version](README.md)

**Controlled division, not small bodies, destroyed the specialists in 18.0.** That experiment never bred the four-cell rule with release switched off. Now it has been, from the same founders. Specialists stayed at 40.0% of groups. With release on they fell to 1.1%. **The second half of the story is weaker.** We could not show that larger bodies protect against controlled division specifically.

> **Added after 21.0.** The open question below, protection against release specifically, was tested again on 36 new sources. [It was confirmed](REPLICATION21.md), with smaller and less uniform effects.

| Question | Frozen criterion | Result |
|---|---|---|
| Do specialists persist in small bodies without release? | 10% of groups on average and in half of the sources | **Yes.** 40.0%, 11 of 12 |
| Is controlled division what destroys them? | They persist, and more remain with release off than on | **Yes**, in all 12 sources |
| Do larger bodies protect specifically against release? | Release costs more under the four-cell rule than the six-cell rule | **Not shown.** Holm p 0.15 |

| Divided groups % | Release on | Sources at 10%+ | Release off | Sources at 10%+ |
|---|---:|---:|---:|---:|
| Four-cell rule | 1.1 | 0/12 | 40.0 | 11/12 |
| Six-cell rule | 38.3 | 9/12 | 49.5 | 11/12 |

## Planned tests

One value per source, two-sided exact sign flips, one Holm family of three at 5%.

| Test, points of divided groups | n | Mean difference | Median | Sources up | Raw p | Holm p |
|---|---:|---:|---:|---:|---:|---:|
| Four-cell rule, release off v on | 12 | 38.94 | 38.27 | 12 | 0.0004883 | 0.001465 |
| Cost of release, four-cell minus six-cell rule | 12 | 27.76 | 21.48 | 8 | 0.07373 | 0.1475 |
| Release off, six-cell v four-cell rule | 12 | 9.418 | 15.49 | 8 | 0.2827 | 0.2827 |

## How to read it

- **What stands.** Under the four-cell rule, letting bodies evolve release ends division of labor. The two lines share founders, draws, environments and scoring, and differ only in whether release can act.
- **What also stands.** With release available, the six-cell rule keeps far more specialists than the four-cell rule. That is the first test of [18.0](ROOM.md) and is unchanged.
- **What is not shown.** That the six-cell rule works by blocking the harm of release in particular. The average points that way, 38.9 points lost against 11.2, but four sources go the other way and the result could be chance. It is not evidence that the effect is absent either. Twelve sources give this comparison of four lines little power.
- **Body size without release** made no significant difference, 49.5% against 40.0%.
- **The loss is fast** (unplanned). During breeding with release on, divided groups fell from 35% to 5% within 10 generations while the bond release gene rose. With release off they stayed between 25% and 40% on average in every generation.

## By source

| Source | Stage one | Four-cell, on | Four-cell, off | Six-cell, on | Six-cell, off |
|---|---:|---:|---:|---:|---:|
| 24002 | 24.9 | 0.0 | 63.5 | 40.6 | 61.6 |
| 24006 | 55.9 | 0.1 | 37.8 | 82.7 | 22.1 |
| 24009 | 25.0 | 9.7 | 34.3 | 0.1 | 56.9 |
| 24010 | 11.3 | 0.1 | 61.7 | 45.2 | 49.4 |
| 24011 | 37.5 | 0.0 | 27.5 | 53.1 | 59.0 |
| 24014 | 64.2 | 0.0 | 44.7 | 64.7 | 55.6 |
| 24015 | 32.7 | 3.1 | 60.4 | 0.0 | 67.0 |
| 24016 | 48.5 | 0.0 | 2.7 | 46.9 | 30.6 |
| 24017 | 27.6 | 0.2 | 30.0 | 53.2 | 61.6 |
| 24020 | 14.4 | 0.0 | 17.5 | 13.7 | 68.0 |
| 24021 | 36.5 | 0.0 | 38.9 | 2.1 | 58.9 |
| 24022 | 66.7 | 0.0 | 61.7 | 57.1 | 2.9 |

| Line, release off | Mean mature group | Six-cell cycles per world | Exchange cut |
|---|---:|---:|---:|
| Four-cell rule | 3.95 | 36.7 | 23.5 |
| Six-cell rule | 5.17 | 44.1 | 29.8 |

## Limits

- These are the 12 screened sources of 18.0 again. Three of the four lines had been seen before this plan was written. This closes a gap and is not an independent replication.
- The control is 100 more generations of the regime that made the founders, so its persistence was expected.
- Lines, worlds and body rules are those of one small simulated basin.

## Reproduce

```sh
FLAGS="--cfg arena12 --cfg primordia13 --cfg primordia14 --cfg primordia15 --cfg primordia16 --cfg primordia17 --cfg primordia18 --cfg primordia19 --cfg primordia20"
rustc --edition 2021 -O $FLAGS --test world.rs -o /tmp/tests20
/tmp/tests20
python3 stats20.py
python3 reproduce.py --panels '!' --jobs 4
```

A source takes about two minutes on one core. The program first rebuilds the 18.0 founders, and all 12 matched their archived assay exactly.

**Data.** [Garden](garden20.csv) · [Generations](lines20.csv). Line 5 is the control and line 4 the founders. Columns are as in [export18.py](export18.py).
