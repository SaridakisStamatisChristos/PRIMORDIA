# PRIMORDIA 13.0 · Lineage

[Play](https://saridakisstamatischristos.github.io/PRIMORDIA/) · [Frozen plan](PLAN13.md) · [Basin 12.0 and earlier](BASIN12.md) · [Current version](README.md)

> **Later finding.** [Threshold 14.0](THRESHOLD.md) measured group sizes in new lines bred the same way. Selection for splits shrinks groups, and most cycles come from parents of two or three cells. The duel advantage below also did not hold in an undisturbed basin without group transfers. Read M6 as an advantage under that transfer scheme.

**Groups can evolve to reproduce better as groups.** After 100 generations of artificial selection between demes, selected lines completed 266 split-and-regrowth cycles per deme against 39 in random controls. The gain appeared in all 31 sources and held in new environments and in direct competition. **Division of labor did not drive it.** Blocking resource exchange made no detectable difference, and no world reached 20 consecutive cycles.

| Milestone | Frozen criterion | Result |
|---|---|---|
| M4 · Persistence | A world with 20 consecutive cycles | **Not met.** Best 16 across 124 selected worlds, with every split in that chain loss-free. The archived record remains 19 |
| M5 · Specialized function | Exchange or mark responses help in same-genome contests | **Not met** |
| M6 · Collective advantage | Selected lineages win duels on splits and final cells | **Met**, with limits below |
| M7 · Response to selection | Selected beats random after 100 generations | **Met** |

Open **13.0 results** on the site for the generation chart.

## Selection between groups

32 fresh sources, 31 with a donor. Each line has 16 demes. A deme starts from four reset cells whose genomes come from one mature group and lives 600 ticks alone. In the selected line the four demes with the most successful splits found the next 16. In the random line four eligible demes are drawn at random. Only genomes pass between generations. Cells never read the score.

| Generation | 1 | 11 | 21 | 41 | 61 | 81 | 100 |
|---|---:|---:|---:|---:|---:|---:|---:|
| Selected, cycles per deme | 28.8 | 91.7 | 143.8 | 197.1 | 227.4 | 247.4 | 263.1 |
| Random | 28.8 | 28.1 | 33.8 | 34.5 | 34.8 | 37.8 | 39.2 |

| Test | n | First | Second | Difference | Raw p | Holm p |
|---|---:|---:|---:|---:|---:|---:|
| Garden cycles per deme, selected v random | 31 | 266.27 | 38.907 | 227.36 | 9.3132e-10 | 5.5879e-09 |
| Duel splits, selected v random | 31 | 726.23 | 59.637 | 666.59 | 1.5832e-08 | 4.7497e-08 |
| Duel final cells, selected v random | 31 | 139.51 | 57.508 | 82 | 0.0031271 | 0.0062541 |
| Longest chain, selected v random | 31 | 11.71 | 6.4516 | 5.2581 | 1.8626e-09 | 9.3132e-09 |
| Longest loss-free chain, selected v random | 31 | 11.065 | 4.6129 | 6.4516 | 1.8626e-09 | 9.3132e-09 |
| Selected garden cycles per deme, exchange on v off | 31 | 266.27 | 265.95 | 0.31552 | 0.3613 | 0.3613 |

Six planned two-sided exact sign-flip tests share one Holm correction at 5%. Garden, duel and chain environments were never used during selection. Duels run eight Basin rounds with uniform transfers and no score.

### What changed

These comparisons are descriptive. They were not planned tests.

- Selected demes made 21% more births than random demes but 107 cycles per 1,000 births instead of 19. Final cell counts were 9% higher. More cells alone do not explain the gain.
- 93% of selected cycles were loss-free, against 46% in random lines and 38% in ancestors. Selected groups divide without losing members.
- The energy response of bonds became strongly negative (mean −27, random +5). Bonds weaken when cells are well fed, so groups tend to split when they can afford to regrow. The respiration gene also fell.
- Exporter and divider roles became rarer, from 148 pattern ticks per deme in random lines to 97.
- Median realized heritability was 0.046 over the whole experiment. The response slows as lines improve.

## Twins

96 fresh sources, 92 with a donor. Both sides start with identical genomes. Only one lineage is treated, on patchy terrain, for eight rounds. This removes the genome differences that limited [Basin](BASIN12.md).

| Test | n | First | Second | Difference | Raw p | Holm p |
|---|---:|---:|---:|---:|---:|---:|
| Exchange cut, splits | 92 | 80.957 | 91.951 | -10.995 | 0.26643 | 1 |
| Mark responses muted, splits | 92 | 93.598 | 74.777 | 18.821 | 0.054117 | 0.3247 |
| Pattern minus control genomes, splits | 92 | — | — | -10.495 | 0.4315 | 1 |
| Exchange cut, final cells | 92 | 93.957 | 101.22 | -7.2663 | 0.55736 | 1 |
| Mark responses muted, final cells | 92 | 108.16 | 91.837 | 16.321 | 0.24772 | 1 |
| Pattern minus control genomes, final cells | 92 | — | — | -17.353 | 0.28032 | 1 |

Uncorrected checks:

| Test | n | First | Second | Difference | Raw p | Holm p |
|---|---:|---:|---:|---:|---:|---:|
| Sham, splits | 92 | 77.217 | 77.217 | 0 | 1 | — |
| Exchange cut, control genomes, splits | 92 | 86.924 | 87.424 | -0.5 | 0.96404 | — |
| Sham, final cells | 92 | 98.565 | 98.565 | 0 | 1 | — |
| Exchange cut, control genomes, final cells | 92 | 104.78 | 94.696 | 10.087 | 0.43072 | — |

Neither exchange nor the mark responses gave a detectable advantage. Sham differences are exactly zero by construction, because swapping sides mirrors the labels. That confirms the labels are neutral. A nonsignificant difference does not establish equivalence.

## Limits

- M7 is a response to artificial selection between isolated demes. It does not show that this selection arises on its own in an open world.
- The duels show that selected lineages beat drifting ones. They do not separate the group contribution from improvements in individual cells. Repeating them with bonds disabled would.
- Splits, the selected score, are also one duel endpoint. Final cells are the more independent evidence.
- M4 was tested with four 40,000-tick worlds per line. An excluded pilot world reached 19. Score rewards many cycles, not long chains.

## Reproduce

```sh
rustc --edition 2021 -O --cfg arena12 --cfg primordia13 --test world.rs -o /tmp/tests13
/tmp/tests13
python3 stats13.py
python3 reproduce.py --panels y --jobs 4
python3 reproduce.py --panels z --jobs 4
```

Panel y reruns the twins, a few seconds per source. Panel z reruns the selection experiment, about a minute per source. [export13.py](export13.py) names every column.

**Data.** [Donors](donors13.csv) · [Twins](twins13.csv) · [Generations](lines13.csv) · [Duels](duels13.csv) · [Garden](garden13.csv) · [Chains](chains13.csv) · [Gene sums](genes13.csv). In the selection files, line 0 is the ancestor, 1 random and 2 selected, except in lines13.csv, where 0 is random and 1 selected. In duels A is selected and B random. In twins A is untreated and B treated.

The experiments run natively. The browser engine is unchanged from 12.0 and cannot replay them yet.
