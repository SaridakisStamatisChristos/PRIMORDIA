# PRIMORDIA 17.0 · Cleavage

[Play](https://saridakisstamatischristos.github.io/PRIMORDIA/) · [Watch 20 body cycles](https://saridakisstamatischristos.github.io/PRIMORDIA/?chain17=1) · [Frozen plan](PLAN17.md) · [Common ground 16.0 and earlier](COMMON.md)

**Cells evolved to divide their bodies on purpose, and a lineage of real bodies reached 20 cycles.** Cells gained the option to release a bond when a neighbor agrees. The genes start at zero. In all 16 sources selection turned them on and bodies learned to split between well-connected cells instead of dropping single ones. Two worlds in two sources reached 20 consecutive body cycles without losing a cell. **It came at a price: division of labor almost vanished.**

| Question | Frozen criterion | Result |
|---|---|---|
| M4 · Persistence of bodies | An unseen world with 20 consecutive body cycles | **Met**, narrowly. 2 of 1,024 worlds, both at exactly 20 |
| Controlled division | Longer chains than the control line, and only with release enabled | **Met** in all 16 sources |
| Controlled division in company | Beats a twin with release genes at zero | **Met** |
| Better division of labor | More divided groups with release | **Not met.** Fewer, 0.7% against 14.8% |
| Lifelong roles | At least half of committed cells | **Not met.** 12.6% |

Open **17.0 results** on the site to compare sources and replay the 20 cycles.

## The new ability

Each cell weighs its energy, its number of bonds and its developmental mark with three heritable genes. If the result passes a threshold it picks one bonded neighbor, and the bond opens only if both pick each other. No cell sees group size, chain depth or the score. Release costs nothing, which may flatter it. The ability is off in all earlier experiments, whose results still reproduce.

## Planned tests

16 fresh sources, all with a donor. One value per source, two-sided exact sign flips, one Holm family of six at 5%. Paired lines share founders and environments and differ only in whether release is enabled.

| Test | n | First | Second | Difference | Sources up | Raw p | Holm p |
|---|---:|---:|---:|---:|---:|---:|---:|
| Longest body chain, release line v control line | 16 | 15.75 | 7.625 | 8.125 | 16 | 3.052e-05 | 0.0001831 |
| Longest body chain, release on v disabled | 16 | 15.75 | 6.062 | 9.688 | 16 | 3.052e-05 | 0.0001831 |
| Body cycles per world, release line v control line | 16 | 415.5 | 99.61 | 315.8 | 16 | 3.052e-05 | 0.0001831 |
| Meetings, release line v zeroed twin, cells | 16 | 88.17 | 40.96 | 47.21 | 15 | 0.0003967 | 0.0007935 |
| Divided groups %, release v control | 16 | 0.7388 | 14.8 | -14.06 | 1 | 0.0001221 | 0.0003662 |
| Lifelong roles %, release v control | 16 | 12.6 | 11.66 | 0.9381 | 5 | 0.9346 | 0.9346 |

## M4 · Twenty body cycles

| Assay | Mean longest | Best | Best loss-free | Worlds at 20+ | Sources at 20+ | Worlds at 10+ | Body cycles per world |
|---|---:|---:|---:|---:|---:|---:|---:|
| Control line | 7.625 | 10 | 8 | 0/1024 | 0/16 | 1/1024 | 99.6 |
| Release line | 15.75 | 20 | 20 | 2/1024 | 2/16 | 291/1024 | 415.5 |
| Release line, disabled | 6.062 | 9 | 5 | 0/1024 | 0/16 | 0/1024 | 54.9 |

Take release away from the same genomes and the longest chain falls from 15.8 to 6.1. The ability is what carries the chains.

| Assay | Splits that qualify | Of those, both halves regrow | Chains ended by shedding | Mean mature group |
|---|---:|---:|---:|---:|
| Control line | 41.3% | 33.2% | 41.4% | 4.92 |
| Release line | 70.4% | 35.3% | 17.7% | 2.88 |
| Release line, disabled | 35.2% | 25.9% | 47.5% | 5.80 |

- **What evolved.** The gene that weighs bonds rose in every source (mean 49). A cell with one bond then refuses and a cell with two agrees, so a row of four opens in the middle.
- **What remains hard.** Only a third of clean splits still regrow both halves, about the same as the control. Chains are longer because far more divisions qualify and fewer cells are shed.
- **The bodies are small.** In the two 20-cycle chains every parent has four to six cells and splits into pieces of two to four, mostly two and two or two and three. Four is the smallest parent the rule allows. As in [14.0](THRESHOLD.md), selection settles near the shortest cycle that counts.

## The price

| Trade-off line | Body cycles per deme | With exchange cut | Divided groups % | Lifelong % of committed |
|---|---:|---:|---:|---:|
| Control | 60.0 | 52.6 | 14.80 | 11.7 |
| Release | 169.6 | 169.2 | 0.74 | 12.6 |

In the trade-off world, release nearly tripled body cycles, and specialists disappeared. Divided groups fell from 14.8% to 0.7%, and cutting exchange no longer mattered (unplanned comparison, p = 0.69). Small bodies that keep halving, about every 30 ticks in the filmed lineage, may have little time or room for two jobs. With this score, fast reproduction and division of labor compete.

The control line replicates 15.0 and 16.0 again: exchange helps, and 6 of 16 sources pass 10% divided.

## Limits

- M4 passed at exactly the threshold in 2 of 16 sources. Most release lines stop between 12 and 18.
- One pilot of fifteen reached 22. Pilots are excluded.
- The zeroed twin in the meetings can mutate its release genes back, so that test is conservative.
- All breeding is artificial selection between isolated demes, except where stated.

## Reproduce

```sh
FLAGS="--cfg arena12 --cfg primordia13 --cfg primordia14 --cfg primordia15 --cfg primordia16 --cfg primordia17"
rustc --edition 2021 -O $FLAGS --test world.rs -o /tmp/tests17
/tmp/tests17
python3 stats17.py
python3 reproduce.py --panels % --jobs 4
rustc --edition 2021 -O $FLAGS world.rs -o /tmp/world17
/tmp/world17 film17 23010 56 | sed -n 's/^FILM//p' | cmp - chain17.json
```

Each source takes about six minutes on one core. [export17.py](export17.py) names every column.

**Data.** [Donors](donors17.csv) · [Generations](lines17.csv) · [Chains](chains17.csv) · [Meetings](meetings17.csv) · [Garden and roles](garden17.csv) · [Filmed lineage](chain17.json). Lines are numbered as in the [plan](PLAN17.md). Chain assays are 0 control, 1 release and 2 release line with the ability disabled.

The experiments run natively. The browser replays recorded frames. Its live engine is unchanged from 12.0 and has no bond release.

`reproduce.py` reruns the main campaigns from 5.0 to 17.0 and the 4.0 reference worlds, comparing every row. For example, `python3 reproduce.py --panels x --seed 16001` checks one Basin source. Its header lists the panel letters. `rust-toolchain.toml` and `package-lock.json` pin the compiler and the browser test driver.

## License

[Apache License 2.0](LICENSE)
