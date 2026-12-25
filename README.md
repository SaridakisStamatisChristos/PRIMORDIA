# PRIMORDIA 15.0 · Bodies

[Play](https://saridakisstamatischristos.github.io/PRIMORDIA/) · [Watch a body lineage](https://saridakisstamatischristos.github.io/PRIMORDIA/?chain15=1) · [Frozen plan](PLAN15.md) · [Threshold 14.0 and earlier](THRESHOLD.md)

**Specialized cells evolved from scratch, and their groups depend on them.** In a world where one cell cannot do two jobs well, 100 generations of selection for body cycles raised groups holding both specialists from 0.1% to about 12%. Exchange between cells then gave 19% more cycles. It happened in 6 of 16 sources. **Long chains of real bodies are still out of reach.** The best has 10 cycles, not 20.

| Milestone | Frozen criterion | Result |
|---|---|---|
| M4 · Persistence of bodies | 20 consecutive body cycles in an unseen world | **Not met.** Best 10. The original rule was passed in [14.0](THRESHOLD.md) with two-cell groups |
| M5 · Specialized function | Exchange helps lines evolved from scratch, and at least 10% of their groups are divided | **Met**, narrowly on the second part (11.6%) |
| M6 · Group-level advantage | Bred lines win under fast drainage, and need bonds to do so | **Not met.** Bred lines lose |
| M7 · Response to selection | Met in [13.0](LINEAGE.md) | Seen again. Bred lines made more body cycles than random ones in 16 of 16 sources |

Open **15.0 results** on the site to watch evolved specialists and the 10-cycle lineage.

## The body rule

A cycle now counts only if the parent has at least four cells and at least two fragments of two or more cells both regrow. Any other split ends the chain. The rule changes what is recorded and never what cells do.

## Planned tests

16 fresh sources, all with a donor. One value per source, two-sided exact sign flips, one Holm family of eight at 5%.

| Test | n | First | Second | Difference | Sources up | Raw p | Holm p |
|---|---:|---:|---:|---:|---:|---:|---:|
| Longest body chain, body line v random | 16 | 7.812 | 4.812 | 3 | 15 | 6.104e-05 | 0.0004272 |
| Longest body chain, body line v original-rule line | 16 | 7.812 | 4.375 | 3.438 | 15 | 9.155e-05 | 0.0005493 |
| Body cycles per world, body line v original-rule line | 16 | 139 | 22.1 | 116.9 | 16 | 3.052e-05 | 0.0002441 |
| Rivals, fast drainage with bonds, cells | 16 | 62.52 | 114.7 | -52.22 | 3 | 0.0217 | 0.0217 |
| Fast drainage, advantage with bonds v without | 16 | -52.22 | -107.3 | 55.12 | 11 | 0.01004 | 0.02008 |
| Standard drainage, advantage with bonds v without | 16 | -59.13 | -118.4 | 59.27 | 15 | 0.0006104 | 0.002441 |
| Trade-off body cycles per deme, exchange on v off | 16 | 57.59 | 48.43 | 9.158 | 12 | 0.001221 | 0.003662 |
| Divided groups %, exchange open v blocked | 16 | 36.3 | 1.049 | 35.25 | 15 | 9.155e-05 | 0.0005493 |

## M5 · Specialists

The trade-off world is the one from 14.0. An even split of effort makes 6 quarter units of each reserve per tick, full commitment makes 24 of one. A group is divided when it holds a cell committed to each. The score counts body cycles and never mentions roles or exchange.

| Trade-off line | Body cycles per deme, exchange on | Off | Divided groups % | Sources at 10%+ |
|---|---:|---:|---:|---:|
| Evolved from scratch | 57.6 | 48.4 | 11.57 | 6/16 |
| Seeded | 60.8 | 44.2 | 36.30 | 12/16 |
| Seeded, exchange blocked | 55.3 | 55.3 | 1.05 | 0/16 |

- **It evolved.** Divided groups in the unseeded line rose from 0.1% at the start to 2% at generation 20 and 14% in the last generation, with swings between generations.
- **It works through exchange.** In the six sources above 10%, groups made 69 cycles per deme with exchange and 51 without. In the other ten the figures were 51 and 47. This split was not planned.
- **It is kept.** Lines seeded with hand-built specialists dipped to 8% divided and recovered to 33–36%. With exchange blocked during breeding, specialists vanished in every source.
- **It is not shown to be better.** Lines bred with exchange blocked reached 55 cycles per deme by other means, against 61 for seeded lines (unplanned comparison, p = 0.18).

In 14.0 the same world was scored on metabolic yield under the original rule, and only 0.15% of groups were divided. Rewarding larger bodies made the difference possible. Both the score and the rule changed, so we cannot say which mattered more.

## M4 · Longer chains

| Line | Mean longest body chain | Best | Worlds at 20+ | Body cycles per world | Splits that qualify | Of those, both halves regrow | Mean mature group |
|---|---:|---:|---:|---:|---:|---:|---:|
| Random | 4.812 | 7 | 0/1024 | 52.1 | 22.3% | 20.3% | 4.55 |
| Original rule | 4.375 | 7 | 0/1024 | 22.1 | 3.1% | 28.2% | 2.34 |
| Body rule | 7.812 | 10 | 0/1024 | 139.0 | 33.8% | 30.5% | 4.06 |

Compared with breeding under the original rule, breeding for body cycles made six times more of them and kept groups near four cells instead of two. Chains still break early:

| How chains end | Body split | Shed single cells | Other split | Merged | Died |
|---|---:|---:|---:|---:|---:|
| Random | 33.9% | 55.0% | 0.1% | 0.5% | 10.6% |
| Original rule | 24.5% | 64.1% | 0.5% | 0.1% | 10.9% |
| Body rule | 39.2% | 49.5% | 0.1% | 0.2% | 11.1% |

Half of all chains end when a body sheds single cells. Of the clean splits, fewer than a third regrow both halves. Reaching 20 needs bodies that hold together between divisions.

## M6 · Bred lines lose

Under fast drainage, lines bred for body cycles averaged 63 cells against 115 for random lines. Without bonds they lost by more, under both drainage regimes. Bonds therefore help the bred lines, but not enough to repay the cost of breeding for cycles. Isolated demes reward dividing on schedule. A shared basin rewards holding space.

## Limits

- M5 is one evolved trade-off, under artificial selection between isolated demes. The 10% bar was passed on average, by 6 of 16 sources.
- Specialists differ in how they allocate effort at a given moment. Whether a cell keeps its role for life was not measured.
- One of the 16 unseeded trade-off lines made no body cycles in the garden. It counts as zero.
- A nonsignificant difference does not establish equivalence.

## Reproduce

```sh
FLAGS="--cfg arena12 --cfg primordia13 --cfg primordia14 --cfg primordia15"
rustc --edition 2021 -O $FLAGS --test world.rs -o /tmp/tests15
/tmp/tests15
python3 stats15.py
python3 reproduce.py --panels 9 --jobs 4
rustc --edition 2021 -O $FLAGS world.rs -o /tmp/world15
/tmp/world15 roles15 21014 | sed -n 's/^ROLES//p' | cmp - roles15.json
/tmp/world15 film15 21007 45 | sed -n 's/^FILM//p' | cmp - chain15.json
```

Each source takes about ten minutes on one core. [export15.py](export15.py) names every column.

**Data.** [Donors](donors15.csv) · [Generations](lines15.csv) · [Chains](chains15.csv) · [Rivals](rivals15.csv) · [Garden](garden15.csv) · [Filmed specialists](roles15.json) · [Filmed lineage](chain15.json). Lines are 0 random, 1 original rule, 2 body rule, 3 trade-off world from scratch, 4 seeded with specialists and 5 seeded with exchange blocked.

The experiments run natively. The browser replays recorded frames, and its live engine is unchanged from 12.0.

`reproduce.py` reruns the main campaigns from 5.0 to 15.0 and the 4.0 reference worlds, comparing every row. For example, `python3 reproduce.py --panels x --seed 16001` checks one Basin source. Its header lists the panel letters. `rust-toolchain.toml` and `package-lock.json` pin the compiler and the browser test driver.

## License

[Apache License 2.0](LICENSE)
