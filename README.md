# PRIMORDIA 19.0 · Open water

[Play](https://saridakisstamatischristos.github.io/PRIMORDIA/) · [Run evolved creatures](https://saridakisstamatischristos.github.io/PRIMORDIA/?creatures=1) · [Frozen plan](PLAN19.md) · [Follow-up plan](PLAN19B.md) · [Mechanism 22.0](MECHANISM.md) · [Replication 21.0](REPLICATION21.md) · [Missing control 20.0](CONTROL.md) · [Room for two 18.0 and earlier](ROOM.md)

**Evolved specialists can last in the wild.** Every earlier milestone relied on artificial selection. Here breeding stops, and nobody scores worlds or picks parents. After 300,000 ticks in open basins, 21% of groups still held both specialists where cells can share, against 1% where sharing is blocked. We had predicted that specialists would disappear. Controlled division and life in groups survived in every source. **None of this shows that specialists arise without breeding.** From the unbred ancestor they did not.

| Question | Frozen criterion | Result |
|---|---|---|
| Do specialists survive in open basins? | 10% of groups on average and in half of the sources | **Yes** at 60,000 ticks, 25.2%, 9 of 12 |
| Do they last five times longer? | Same bar at 246,000–300,000 ticks | **Yes, just.** 21.3%, 6 of 12 |
| Does sharing keep them? | More with exchange open than blocked | **Yes**, in all 12 sources |
| Do they survive in short-lived pools? | Same bar | **No.** 0.7% if any group can cross, 13.6% but only 5 of 12 if only large bodies can |
| Do they arise in the open? | Same bar from the unbred ancestor | **No.** 0.1% |
| Does controlled division survive? | Release still adds cycles | **Yes**, in all 12 sources |
| Does living in groups survive? | Survivors beat their solitary twins | **Yes**, 267 v 3 cells |

## Design

Sources were bred as in 18.0 and entered if at least 10% of their groups were divided after both steps. It took 45 sources to find 12. Breeding ends there.

**Open basins** run alone from one founding group each. **Pools** dry up every 600 ticks, and each new pool gets one group drawn by lot from all sixteen. In some arms only bodies of six or more cells can make the crossing. That is a condition of the world that we chose, and it favors larger bodies, but no one scores or ranks anything.

## Planned tests at 60,000 ticks

One value per source, two-sided exact sign flips, one Holm family of seven at 5%.

| Test | n | First | Second | Difference | Sources up | Raw p | Holm p |
|---|---:|---:|---:|---:|---:|---:|---:|
| Divided groups %, open basins v bred line | 12 | 25.21 | 61.82 | -36.6 | 0 | 0.0004883 | 0.003418 |
| Divided groups %, large-body pools v bred line | 12 | 13.58 | 61.82 | -48.24 | 0 | 0.0004883 | 0.003418 |
| Divided groups %, large-body pools, exchange open v blocked | 12 | 13.58 | 0.515 | 13.06 | 8 | 0.007812 | 0.007812 |
| Mean mature body, large-body v any-group pools | 12 | 6.571 | 2.643 | 3.928 | 12 | 0.0004883 | 0.003418 |
| Four-cell cycles per world, any-group pools, release on v disabled | 12 | 157.7 | 38.9 | 118.8 | 12 | 0.0004883 | 0.003418 |
| Cells, open-basin survivors v solitary twins | 12 | 267.2 | 3.209 | 264 | 12 | 0.0004883 | 0.003418 |
| Cells, open-basin survivors v bred line | 12 | 235 | 36.17 | 198.8 | 12 | 0.0004883 | 0.003418 |

| Line | Divided groups % | Sources at 10%+ | Mean mature body | Six-cell cycles per world | Exchange cut | Four-cell cycles per world | Release disabled |
|---|---:|---:|---:|---:|---:|---:|---:|
| Bred line | 61.8 | 12/12 | 4.32 | 90.2 | 59.3 | 129.7 | 54.7 |
| Open basins | 25.2 | 9/12 | 5.50 | 25.3 | 21.7 | 59.2 | 32.7 |
| Pools, any group | 0.7 | 0/12 | 2.64 | 2.9 | 2.8 | 157.7 | 38.9 |
| Pools, six cells or more | 13.6 | 5/12 | 6.57 | 20.4 | 17.7 | 45.3 | 32.0 |
| Same, exchange blocked | 0.5 | 0/12 | 6.65 | 18.9 | 19.1 | 40.7 | 26.6 |
| Same, from the unbred ancestor | 0.1 | 0/12 | 6.85 | 8.4 | 8.3 | 23.4 | 21.1 |

| Divided groups % by period of 600 ticks | 1 | 5 | 10 | 20 | 40 | 60 | 80 | 100 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Open basins | 61.0 | 59.8 | 52.1 | 42.9 | 34.6 | 31.8 | 28.0 | 27.6 |
| Pools, any group | 61.0 | 47.5 | 38.5 | 25.0 | 3.8 | 2.1 | 0.8 | 0.6 |
| Pools, six cells or more | 61.0 | 59.0 | 52.1 | 44.6 | 28.7 | 21.2 | 19.9 | 12.7 |
| Same, exchange blocked | 42.6 | 27.7 | 21.7 | 11.5 | 5.5 | 0.4 | 0.2 | 0.4 |
| Same, from the unbred ancestor | 0.6 | 1.5 | 1.8 | 1.7 | 1.2 | 0.6 | 0.2 | 0.1 |

## Do they last?

The share was still falling at 60,000 ticks, so a second plan was frozen before a longer run. It made no prediction.

| Test | n | First | Second | Difference | Sources up | Raw p | Holm p |
|---|---:|---:|---:|---:|---:|---:|---:|
| Late share %, exchange open v blocked | 12 | 21.32 | 1.001 | 20.32 | 12 | 0.0004883 | 0.0009766 |
| Late v early share %, exchange open | 12 | 21.32 | 29.49 | -8.168 | 1 | 0.001465 | 0.001465 |

| Divided groups %, thousand ticks | 6 | 30 | 60 | 120 | 180 | 240 | 300 |
|---|---:|---:|---:|---:|---:|---:|---:|
| Exchange open | 52.1 | 33.0 | 27.6 | 21.6 | 22.5 | 21.0 | 18.8 |
| Exchange blocked | 19.0 | 3.3 | 2.0 | 1.3 | 1.4 | 1.2 | 1.0 |

Sources at 10%+ late: open 6/12, blocked 0/12. Late share by source, open: 7.9, 7.3, 22.9, 40.1, 39.3, 51.0, 39.3, 0.8, 1.9, 0.2, 44.4, 0.7

Specialists declined early and then nearly leveled off. The sources split into two kinds: eight keep between 7% and 51%, and four end below 2%. The 10% bar was met by exactly half of the sources, the least the plan allowed.

## What we learned

- **Sharing is what holds specialists in place.** Without it they fell to 3% within 30,000 ticks. This is natural selection for division of labor within these worlds, on founders that breeding supplied.
- **The world decides which body wins.** Where any group can found a pool, small fast dividers take over and specialists vanish, as under the four-cell rule in [18.0](ROOM.md). A [later control](CONTROL.md) and a [replication on 36 new sources](REPLICATION21.md) show that controlled division, not small size alone, usually ends them there, and that larger bodies protect against it, [by linking release to cell roles](MECHANISM.md). Where only large bodies cross, bodies average 6.6 cells instead of 2.6. Left alone in open basins they reach 10.8.
- **Breeding made poor competitors.** After 60,000 ticks in the open, survivors beat the bred line they came from, 235 cells to 36.
- **Bodies in the open cycle less.** Six-cell cycles fell from 90 to 25 per world. Long chains were a product of breeding for them.

## Limits

- Specialists were bred first. The open world kept them in some sources and did not create them in any.
- Sources were screened for specialists. The results describe such lines, not evolution in general.
- The follow-up was designed after seeing the first results, on the same 12 sources, and its exchange-open arm continues runs already seen. Its last 240,000 ticks and the blocked arm were new.
- The basins are small, 384 sites, and closed to each other. "Lasting" means 300,000 ticks, not forever, and the share at the end is still slightly lower than midway.

## Reproduce

```sh
FLAGS="--cfg arena12 --cfg primordia13 --cfg primordia14 --cfg primordia15 --cfg primordia16 --cfg primordia17 --cfg primordia18 --cfg primordia19"
rustc --edition 2021 -O $FLAGS --test world.rs -o /tmp/tests19
/tmp/tests19
python3 stats19.py
python3 long19.py
python3 reproduce.py --panels = --jobs 4
rustc --edition 2021 -O $FLAGS world.rs -o /tmp/world19
/tmp/world19 long19 25001 | grep '^LONG'
```

An entered source takes about nine minutes on one core and its long run about twelve. [export19.py](export19.py) and [long19.py](long19.py) name every column.

**Data.** [Sources](sources19.csv) · [Screen](screen19.csv) · [Open worlds over time](land19.csv) · [Garden](garden19.csv) · [Meetings](meetings19.csv) · [Long run](long19.csv) · [Live founders](creatures18.json). Arms are numbered as in the [plan](PLAN19.md), with 5 for the bred line.

`reproduce.py` reruns the main campaigns from 5.0 to 22.0 and the 4.0 reference worlds, comparing every row. For example, `python3 reproduce.py --panels x --seed 16001` checks one Basin source. Its header lists the panel letters. `rust-toolchain.toml` and `package-lock.json` pin the compiler and the browser test driver.

## License

[Apache License 2.0](LICENSE)
