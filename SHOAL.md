# PRIMORDIA 8.0 · Shoal

[Play](https://saridakisstamatischristos.github.io/PRIMORDIA/?shoal=10119) · [Watch the 19-cycle lineage](https://saridakisstamatischristos.github.io/PRIMORDIA/?record8=1) · [Start its world](https://saridakisstamatischristos.github.io/PRIMORDIA/?shoal=10124&fast=1) · [7.0 and earlier](MOSAIC.md)

**Staying attached often helped descendants survive on a porous reef. Stable multicellularity remains unconfirmed.** The longest branch reached 19 consecutive cycles in the initial experiment and 14 on fresh seeds. Every split in the 19-cycle replay coincided with the disappearance of a cell at the age limit.

## Why a reef?

In [7.0](MOSAIC.md), adhesion tended to decline even when cells exchanged resources. Shoal tests whether a local physical hazard can make attachment worthwhile and whether descendants can maintain bonds without sticking to every neighbor.

* Every 16 ticks (10 under frequent drainage), a seed and pulse number determine the open pores independently of the population. Each site has approximately a 39% chance of opening. Coral rings preview the next pulse.
* After movement, cells on solid ground can support neighbors through actual bonds. Support travels up to three edges in synchronous passes. Elasticity and strain affect transmission. Unsupported cells over openings are swept away. Holding on adds stress.
* Two mutable inherited parameters let a cell regulate attachment at division separately from adhesion on contact. Memory and the developmental mark influence expression. New parameters start at zero. Bonds still carry costs and can break.

There are no prescribed cell roles, rewards for group size or commands to split. The observer never selects which cells reproduce. The physical rules are in [shoal.rs](shoal.rs) and [world.rs](world.rs).

## What counts as a cycle?

A connected group with one founder label and at least five ticks of history splits. Within 65 ticks, at least two fragments must simultaneously be at least five ticks old and exceed their respective separation sizes through new births. Mergers interrupt tracking. Depth follows a single branch through qualifying fragments. The persistence criterion remains **20 consecutive cycles**. Founder labels can span genetic differences, and losing a cell can fragment a group. Even crossing 20 would require separate evidence of adaptation.

Open **8.0 results** to inspect a seed or compare the three replays. Step through **Before**, **Split** and **Regrowth**. Red marks cells lost at the split, and gold tracks the next parent where known. Only qualifying fragments appear after separation. **Run to record** replaces the current world and checkpoint, advancing to the first occurrence of peak depth or the final tick if no cycle qualified.

## Matched experiments

The target measures maximum cell descent depth. Each run stops at its target, extinction or 70 times the target in ticks. Each row summarizes the distribution of maximum branch depth across worlds. Cycles count all qualifying events across all branches. Matching seeds aligns initial conditions but subsequent trajectories can diverge.

[Initial data](shoal.csv) · [Experiment log](https://github.com/SaridakisStamatisChristos/PRIMORDIA/actions/runs/51569107327) · Seeds 10101–10124 in each condition. All 144 reached 5,000 generations.

| Panel | Condition | Cycles | Median depth | Best | Late intact wins |
|---|---|---:|---:|---:|---:|
| 0 | Standard reef | 122,119 | 9 | 15 | 17/24 |
| 1 | No drainage | 10,963 | 6 | 9 | 10/24 |
| 2 | No support through bonds | 6,503 | 6 | 13 | 11/24 |
| 3 | Same adhesion trait at birth and contact | 30,688 | 6.5 | 11 | 17/24 |
| 4 | No bonds | 0 | 0 | 0 | — |
| 5 | Frequent drainage | 186,777 | 10 | 19 | 17/24 |

The standard reef produced a deeper branch than no drainage on 22 of 24 seeds, no support on 20 and coupled adhesion on 19. Comparisons with 7.0 also differ in duration and seeds.

[Confirmation data](confirm.csv) · [Experiment log](https://github.com/SaridakisStamatisChristos/PRIMORDIA/actions/runs/51569538198) · Fresh seeds 10201–10232. Of 64 worlds, 63 reached 10,000 generations. Frequent seed 10221 went extinct at generation 4,046.

| Panel | Condition | Cycles | Median depth | Best | Late intact wins |
|---|---|---:|---:|---:|---:|
| 0 | Standard reef | 203,791 | 9 | 14 | 22/32 |
| 5 | Frequent drainage | 284,090 | 8.5 | 13 | 22/31 |

The 208 worlds produced 170,243,717 births and 844,931 qualifying events. None reached depth 20. Frequent drainage increased the number of cycles but its record depth did not replicate.

### Did attachment help?

**Compare adhesion** follows a marked lineage for 600 ticks in two copies of the world. One retains normal behavior. In the other, the marked cells and descendants lose adhesion. A win means a greater sum of living marked cells over time. Early sampling starts at tick 1,000 and late sampling halfway to the generation target. Each uses an eligible single-founder group of at least four cells aged as a group for at least five ticks. The record sample follows a qualifying fragment at the first occurrence of maximum depth. These samples can involve different lineages.

On the fresh seeds, intact groups won 44 of 63 late comparisons, lost 18 and tied once. Marked cells remained at tick 600 in 22 intact copies and six detached copies. Yet the 19-cycle record fragment scored only 115 cell-ticks intact against 537 detached. Both disappeared. A population-level advantage does not establish an advantage for the record lineage.

### How much did the age limit matter?

[Cell losses](losses.csv) · [Sensitivity data](lifespan.csv) · [Experiment log](https://github.com/SaridakisStamatisChristos/PRIMORDIA/actions/runs/51570212620)

Across the three featured chains (seeds 10119, 10124 and 10226), all 48 splits lost at least one cell whose previous age was 65. In seed 10124 each split lost exactly one such cell. The audit compares membership across ticks. Other hazards can act on the same tick, so it cannot identify each cause of death.

We reran both drainage rates on the initial 24 seeds with two isolated changes to the native simulator. The varied cutoff uses cell ID and seed to assign ages 32–98 without consuming simulation random draws. Uncapped cells still face starvation and other hazards. The browser keeps the original fixed cutoff.

| Cutoff | Drainage | Median depth | Best | Reached generation 5,000 |
|---|---|---:|---:|---:|
| Varied | Standard | 7 | 11 | 24/24 |
| Varied | Frequent | 8.5 | 11 | 24/24 |
| None | Standard | 7.5 | 11 | 10/24 |
| None | Frequent | 8 | 13 | 3/24 |

All 35 unfinished runs reached the 350,000-tick cap. The uncapped runs therefore have unequal generational exposure. These 96 follow-ups show repeated regrowth without mandatory age expiry, with weaker evidence for long chains. A useful next test would compare equal exposure and track splits with no missing cells separately.

## Reproduce

Serve the repository with Python 3 and open http://localhost:8111/ in a WebGL2 browser.

```sh
python3 -m http.server 8111
```

With Rust, Python 3 and Node.js installed, run individual checks or the full campaigns from the repository root.

```sh
rustc --edition 2021 -O world.rs -o /tmp/world
/tmp/world shoal 5 10124 10124 5000
python3 reproduce.py --panels 01234567 --jobs 4
node verify8.mjs --all
node record8.mjs 5 > /tmp/rapid.json
node audit-losses.js > /tmp/losses.csv
diff losses.csv /tmp/losses.csv
for rule in varied uncapped; do
  for panel in 0 5; do
    python3 lifespan.py "$rule" "$panel" 10101 10124 --check
  done
done
```

The reproduction driver uses 6 and 7 for the confirmation panels. [WASM verification](verify8.mjs) checks the 208 release worlds and 551 paired comparisons. The lifespan variants run separately. In the CSVs, first20 is zero when the criterion was never reached. Held counts supported exposures, including repeated exposures. Each sample block contains the starting tick, group and size followed by intact and cut descendant cell-ticks, final counts, final group counts and peak group counts. A zero starting tick means no sample. The final four columns use [Mosaic's selection decomposition](MOSAIC.md).
