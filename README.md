# PRIMORDIA 14.0 · Threshold

[Play](https://saridakisstamatischristos.github.io/PRIMORDIA/) · [Watch 25 cycles](https://saridakisstamatischristos.github.io/PRIMORDIA/?chain14=1) · [Frozen plan](PLAN14.md) · [Lineage 13.0 and earlier](LINEAGE.md)

**A lineage passed 20 consecutive cycles for the first time.** Eight worlds in six of 19 sources crossed the threshold set in 5.0. The longest chain reached 25, and no split in any of the eight chains lost a cell. **The groups are tiny.** In the 25-cycle chain every parent has two cells, which separate and each regrow a partner.

| Milestone | Frozen criterion | Result |
|---|---|---|
| M4 · Persistence | An unseen world with 20 consecutive cycles | **Met** in 8 of 1,216 worlds bred for chain depth, 0 of 2,432 others |
| M5 · Specialized function | Evolved lines depend on exchange and at least 10% of groups are divided | **Not met.** 0.15% of groups divided |
| M6 · Group-level advantage | Selected lines win undisturbed contests, and need bonds to do so | **Not met** |
| M7 · Response to selection | Met in [13.0](LINEAGE.md) | Seen again here for chain length |

Open **14.0 results** on the site to compare sources and replay the 25 cycles.

## Planned tests

20 fresh sources, 19 with a donor. One value per source, two-sided exact sign flips, one Holm family of eight at 5%.

| Test | n | First | Second | Difference | Sources up | Raw p | Holm p |
|---|---:|---:|---:|---:|---:|---:|---:|
| Longest chain, depth line v random | 19 | 17.526 | 6.4211 | 11.105 | 19 | 3.8147e-06 | 3.0518e-05 |
| Longest chain, depth line v split line | 19 | 17.526 | 13.263 | 4.2632 | 17 | 0.00039291 | 0.0019646 |
| Rivals with bonds, cells | 19 | 98.655 | 87.702 | 10.953 | 13 | 0.68244 | 1 |
| Rivals without bonds, cells | 19 | 97.028 | 77.998 | 19.03 | 11 | 0.54073 | 1 |
| Bonds change the advantage, cells | 19 | 10.953 | 19.03 | -8.0771 | 6 | 0.64888 | 1 |
| Evolved line reactions per deme, exchange on v off | 19 | 8.4766e+05 | 8.2151e+05 | 26148 | 18 | 7.6294e-06 | 4.5776e-05 |
| Divided groups %, exchange open v blocked | 19 | 4.2353 | 0.015263 | 4.22 | 13 | 0.011108 | 0.044434 |
| Seeded line reactions per deme, exchange on v off | 19 | 7.9023e+05 | 7.2164e+05 | 68595 | 19 | 3.8147e-06 | 3.0518e-05 |

## M4 · Twenty cycles

Line 2 was bred for 200 generations on the summed chain depth of its successful splits. It was then tested in 64 new worlds of 2,000 ticks per source. Rules and criterion are unchanged since 5.0.

| Line | Mean longest chain | Best | Best loss-free | Worlds at 20+ | Loss-free 20+ | Sources at 20+ |
|---|---:|---:|---:|---:|---:|---:|
| Random | 6.421 | 12 | 11 | 0/1216 | 0/1216 | 0/19 |
| Splits | 13.26 | 17 | 17 | 0/1216 | 0/1216 | 0/19 |
| Chain depth | 17.53 | 25 | 25 | 8/1216 | 8/1216 | 6/19 |

### What the chains are made of

This audit was added after the replay showed two-cell groups. It was not planned. It covers every successful split in all 3,648 chain worlds ([data](sizes14.csv)).

| Line | Parents of 2 cells | 3 | 4–7 | 8+ | Mean mature group |
|---|---:|---:|---:|---:|---:|
| Random | 5.8% | 19.4% | 47.9% | 26.9% | 4.29 |
| Splits | 39.0% | 29.5% | 28.7% | 2.7% | 2.53 |
| Chain depth | 61.2% | 19.9% | 17.5% | 1.4% | 2.40 |

Selection found the shortest life cycle available: two cells, then two single cells, then two pairs. That is a repeatable collective cycle with a single-cell stage. It is also the simplest one the criterion allows, because single cells count as fragments. It does not show large or complex bodies that persist.

## M6 · Is the advantage collective?

The [13.0 duels](LINEAGE.md) moved whole groups between rounds, which may itself reward splitting. Here the selected and random lines share one basin for 3,000 ticks with no transfers, with bonds and without. Selected lines were not reliably better in either case, and bonds did not change the difference. Results varied widely between sources. The 13.0 advantage therefore holds under group transfers, not in general.

## M5 · A world that rewards specialists

One cell cannot do both jobs well here. An even split of effort makes 6 quarter units of each reserve per tick, full commitment makes 24 of one.

| Trade-off line | Reactions per deme, exchange on | Off | Births | Divided groups % |
|---|---:|---:|---:|---:|
| Evolved from scratch | 847,658 | 821,511 | 1,696 | 0.15 |
| Seeded | 790,232 | 721,637 | 1,505 | 4.24 |
| Seeded, exchange blocked | 855,667 | 845,787 | 1,445 | 0.02 |
| Hand-built generalist | 597,133 | 557,436 | 1,316 | 0.20 |
| Hand-built specialist | 627,129 | 328,271 | 1,561 | 54.66 |

- **The physics rewards it.** Hand-built specialists made 5% more reactions and 19% more births than matched generalists, and lost almost half their reactions without exchange.
- **It did not evolve.** Lines bred from scratch for yield used exchange slightly (3% more reactions) but almost no group held both specialists.
- **It was rarely kept.** Both planned retention tests passed, but the 4.2% average comes mostly from one source, 20010, where 69% of groups stayed divided. Across all seeded demes the share fell from 27.5% to 3.9%. Evolved generalists out-produced the hand-built specialists.

## Limits

- M4 and M7 come from artificial selection between isolated demes. Nothing here shows that such selection arises in an open world.
- The score rewarded deep chains directly. Passing worlds are still rare, 0.7% of line 2.
- Pilot sources 18002–18005 shaped the scores and the trade-off world and are excluded. The plan recorded that M5 was expected to fail.
- A nonsignificant difference does not establish equivalence.

## Reproduce

```sh
rustc --edition 2021 -O --cfg arena12 --cfg primordia13 --cfg primordia14 --test world.rs -o /tmp/tests14
/tmp/tests14
python3 stats14.py
python3 reproduce.py --panels 8 --jobs 4
rustc --edition 2021 -O --cfg arena12 --cfg primordia13 --cfg primordia14 world.rs -o /tmp/world14
/tmp/world14 film 20014 60 | sed -n 's/^FILM//p' | cmp - chain14.json
/tmp/world14 sizes 20014 100 | grep '^SIZE'
```

Each source takes about seven minutes on one core. [export14.py](export14.py) names every column.

**Data.** [Donors](donors14.csv) · [Generations](lines14.csv) · [Chains](chains14.csv) · [Rivals](rivals14.csv) · [Garden](garden14.csv) · [Parent sizes](sizes14.csv) · [Filmed chain](chain14.json). Lines are 0 random, 1 splits, 2 chain depth, 3 evolved for yield, 4 seeded with specialists, 5 seeded with exchange blocked, 6 hand-built generalist and 7 hand-built specialist.

The experiments run natively. The browser replays the filmed chain from recorded frames, and its live engine is unchanged from 12.0.

`reproduce.py` reruns the main campaigns from 5.0 to 14.0 and the 4.0 reference worlds, comparing every row. For example, `python3 reproduce.py --panels x --seed 16001` checks one Basin source. Its header lists the panel letters. `rust-toolchain.toml` and `package-lock.json` pin the compiler and the browser test driver.

## License

[Apache License 2.0](LICENSE)
