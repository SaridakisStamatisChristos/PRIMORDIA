# PRIMORDIA 16.0 · Common ground

[Play](https://saridakisstamatischristos.github.io/PRIMORDIA/) · [Frozen plan](PLAN16.md) · [Bodies 15.0 and earlier](BODIES.md)

**Groups beat their own identical twins that must live alone.** Under fast drainage, a line that could bond held 191 cells and its solitary twin 4, with the same founder genomes in the same basin. It happened in all 15 sources. Lines bred in a shared world also beat random and ancestral lines everywhere. **Specialists evolved again, but cells rarely keep a role for life, and the best body lineage has 12 cycles, not 20.**

| Question | Frozen criterion | Result |
|---|---|---|
| M6 · Collective advantage | Shared-bred lines beat random ones, and their groups beat solitary twins | **Met** |
| M5 · Specialists, replicated | As in [15.0](BODIES.md) | **Met again**, 12.3% of groups divided, 6 of 15 sources above 10% |
| M5 · In competition | The line beats its twin with exchange cut | **Met** |
| M5 · Lifelong roles | Half of committed cells spend 80% of life in one role without reversing | **Not met.** 15.6% do |
| M4 · Persistence of bodies | 20 consecutive body cycles in an unseen world | **Not met.** Best 12 |

Each milestone from M4 to M7 has now passed at least once: M4 in [14.0](THRESHOLD.md) with two-cell groups only, M5 in 15.0 and here, M6 here, and M7 in [13.0](LINEAGE.md). Long chains of real bodies and lifelong roles remain open.

Open **16.0 results** on the site to watch a group line meet its solitary twin.

## Planned tests

16 fresh sources, 15 with a donor. One value per source, two-sided exact sign flips, one Holm family of seven at 5%. Meetings report mean living cells over ticks 1,501–3,000.

| Test | n | First | Second | Difference | Sources up | Raw p | Holm p |
|---|---:|---:|---:|---:|---:|---:|---:|
| Shared v random, fast drainage | 15 | 164.6 | 30.3 | 134.3 | 15 | 6.104e-05 | 0.0004272 |
| Shared v ancestor, fast drainage | 15 | 174.1 | 22.21 | 151.9 | 15 | 6.104e-05 | 0.0004272 |
| Shared v solitary twin, fast drainage | 15 | 190.6 | 4.183 | 186.4 | 15 | 6.104e-05 | 0.0004272 |
| Shared v solitary twin, standard drainage | 15 | 161.9 | 35.43 | 126.5 | 15 | 6.104e-05 | 0.0004272 |
| Longest body chain, clean v ancestor | 15 | 8 | 4.533 | 3.467 | 14 | 0.0001221 | 0.0004272 |
| Trade-off line v exchange-cut twin | 15 | 180.2 | 75 | 105.2 | 14 | 0.0001221 | 0.0004272 |
| Trade-off body cycles per deme, exchange on v off | 15 | 60.44 | 52.94 | 7.498 | 13 | 0.001099 | 0.001099 |

## M6 · Together or alone

In 15.0, lines bred in isolation lost in a shared basin. Here each propagule met two others per generation and was scored only on the space it held.

| Description only | n | First | Second | Difference | Sources up |
|---|---:|---:|---:|---:|---:|
| Ancestor v solitary twin, fast drainage | 15 | 162.4 | 8.213 | 154.2 | 15 |
| Shared v random, no bonds for either | 15 | 140.8 | 21.36 | 119.5 | 14 |

- **Living in groups pays.** Solitary twins start with the same genomes and share the basin, but their descendants cannot bond. They lost in both drainage regimes.
- **Breeding did not invent this.** The ancestor already beats its own solitary twin by 154 cells. Breeding widened the gap to 186 (unplanned comparison, p = 0.001).
- **Breeding also improved single cells.** The bred line beats random ones even when nobody can bond. Its win over random lines is therefore not proof of better groups. The twins are.
- **Why it works.** Drainage carries off cells over open pores unless bonds tie them to anchored neighbors. Faster drainage makes solitary life harder, as the two twin tests show.

## M5 · Specialists

- **Replicated.** The 15.0 line was rebred from 16 new sources. Exchange again gave more body cycles, 60.4 per deme against 52.9.
- **It holds in competition.** With exchange cut in one of two identical lineages, the intact one held 180 cells against 75.
- **Specialists account for part of it.** The advantage was 166 cells in the six sources above 10% divided and 64 in the other nine (unplanned). Exchange has other uses, and the cut twin still pays for channels it cannot use.
- **Roles are temporary.** In the six divided sources, 59% of committed cells never took the opposite role, but only 17% spent four fifths of life in one role. Cells pass through roles more than they are born to them. Only cells that died during the run are counted, which leaves out the longest-lived.

## M4 · Clean divisions

Four hundred generations of selection for clean divisions reduced shedding and lengthened chains, but not enough.

| Line | Mean longest body chain | Best | Worlds at 20+ | Body cycles per world | Splits that qualify | Of those, both halves regrow | Chains ended by shedding |
|---|---:|---:|---:|---:|---:|---:|---:|
| Ancestor | 4.533 | 8 | 0/960 | 46.7 | 28.7% | 21.5% | 54.8% |
| Clean | 8 | 12 | 0/960 | 100.0 | 42.9% | 34.7% | 39.6% |

Two in five chains still end when a body sheds single cells, and only a third of clean splits regrow both halves. Bodies divide when bonds happen to fail. Nothing in the rules lets a body decide where or when to divide. That is likely the limit.

## Limits

- Solitary twins carry genomes shaped by group life. They show what bonds are worth to these lines, not how a line bred for solitude would do.
- All breeding is artificial selection on sixteen propagules. Shared breeding scores space, not groups, but the best four are still picked by the experiment.
- Pilot sources shaped the design and are excluded. The plan predicted that M6 would pass and that lifelong roles and M4 for bodies would fail.

## Reproduce

```sh
FLAGS="--cfg arena12 --cfg primordia13 --cfg primordia14 --cfg primordia15 --cfg primordia16"
rustc --edition 2021 -O $FLAGS --test world.rs -o /tmp/tests16
/tmp/tests16
python3 stats16.py
python3 reproduce.py --panels @ --jobs 4
rustc --edition 2021 -O $FLAGS world.rs -o /tmp/world16
/tmp/world16 film16 22001 0 | sed -n 's/^DUEL//p' | cmp - duel16.json
```

Each source takes about seven minutes on one core. [export16.py](export16.py) names every column.

**Data.** [Donors](donors16.csv) · [Meetings](meetings16.csv) · [Shared breeding](shared16.csv) · [Clean breeding](clean16.csv) · [Trade-off breeding](trade16.csv) · [Chains](chains16.csv) · [Garden](garden16.csv) · [Roles](roles16.csv) · [Filmed meeting](duel16.json). Meetings are numbered as in the [plan](PLAN16.md).

The experiments run natively. The browser replays recorded frames, and its live engine is unchanged from 12.0.

`reproduce.py` reruns the main campaigns from 5.0 to 16.0 and the 4.0 reference worlds, comparing every row. For example, `python3 reproduce.py --panels x --seed 16001` checks one Basin source. Its header lists the panel letters. `rust-toolchain.toml` and `package-lock.json` pin the compiler and the browser test driver.

## License

[Apache License 2.0](LICENSE)
