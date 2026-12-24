# PRIMORDIA 9.0 · Pulse

[Play](https://saridakisstamatischristos.github.io/PRIMORDIA/?pulse=11009&panel=8) · [Watch seven splits without an age limit](https://saridakisstamatischristos.github.io/PRIMORDIA/?record9=free) · [Data](pulse.csv) · [8.0 and earlier](SHOAL.md)

**A group can split repeatedly while every parent cell survives separation.** Across 144 simulated worlds, the longest such chain reached eight cycles. With automatic age expiry removed, the best reached seven. The persistence criterion remains 20 consecutive cycles. Adaptive multicellularity remains an open question.

## What changed

Every split in [Shoal's 19-cycle replay](SHOAL.md) coincided with a cell disappearing at the age limit. Many previous uncapped trials also ran out of time before reaching their generation target. Pulse compares equal time windows and measures survival at each split directly.

The default world uses seed 11009, standard drainage, no automatic age expiry and an evolvable response to energy. This example was selected after the experiment to show a seven-cycle lineage. Open **9.0 results** to inspect all conditions, compare a marked fragment with its detached copy, or reconstruct a world at its record tick. Reconstruction replaces the active world and checkpoint. The three short replays leave the active world intact.

[Pulse](pulse.rs) adds one inherited coefficient, initially zero. At each division the daughter has a 6% chance of a change between −12 and 12, bounded to ±64. The coefficient multiplies energy relative to 70, scaled to ±1 across a deviation of 48. The mean endpoint adjustment changes how much tension an existing joint withstands. Either sign can evolve. No cell receives group size, lineage depth or a reward for separation. Mutation and lifespan assignments use separate deterministic functions of seed and cell ID, leaving the dynamics random stream untouched.

## How we counted

The [observer](world.rs) keeps the existing cycle definition. A single-founder group aged at least five ticks separates. Within 65 ticks at least two fragments must simultaneously be at least five ticks old and exceed their separation sizes through new births. Mergers interrupt tracking.

A **loss-free cycle** additionally requires every cell from the parent on the previous tick to survive the separation tick. Newborns cannot replace missing members. A qualifying split with a loss resets this streak. A cell can die during later regrowth. The term describes one tick, and cannot distinguish active separation from passive mechanical rupture. The three featured replays independently check the full set of cell IDs across every separation, including cells in fragments that never regrow. Only qualifying fragments appear in the replay after separation.

## Matched trials

[Native experiment](https://github.com/SaridakisStamatisChristos/PRIMORDIA/actions/runs/51590540599) · [WASM replay checks](https://github.com/SaridakisStamatisChristos/PRIMORDIA/actions/runs/51590925506)

Each of 12 fresh seeds (11001–11012) ran under both bond rules, two drainage intervals and three lifespan rules. All 144 worlds completed 180,000 ticks each, for 25,920,000 ticks and 108,938,414 births. The fixed cutoff is 65 ticks, varied cutoffs range from 32 to 98 and uncapped cells can still die from other causes. Equal time permits different generation counts. Uncapped worlds reached generations 930–5,461.

| Panel | Bonds | Drain interval | Age cutoff | Loss-free cycles | Median streak | Best streak | Best including losses |
|---:|---|---:|---|---:|---:|---:|---:|
| 0 | Shoal | 16 | Fixed | 6,680 | 3 | 8 | 15 |
| 1 | Shoal | 16 | Varied | 3,269 | 3 | 4 | 10 |
| 2 | Shoal | 16 | None | 17,556 | 4 | 7 | 9 |
| 3 | Shoal | 10 | Fixed | 3,441 | 3 | 6 | 18 |
| 4 | Shoal | 10 | Varied | 5,393 | 2.5 | 6 | 11 |
| 5 | Shoal | 10 | None | 9,259 | 3.5 | 7 | 10 |
| 6 | Pulse | 16 | Fixed | 4,654 | 3 | 5 | 10 |
| 7 | Pulse | 16 | Varied | 7,617 | 3 | 7 | 10 |
| 8 | Pulse | 16 | None | 15,979 | 4.5 | 7 | 9 |
| 9 | Pulse | 10 | Fixed | 5,888 | 2.5 | 8 | 15 |
| 10 | Pulse | 10 | Varied | 1,887 | 2 | 5 | 8 |
| 11 | Pulse | 10 | None | 14,381 | 4 | 6 | 9 |

Of 731,978 qualifying cycles, 96,004 (13.1%) were loss-free. Both bond rules produced a median best streak of three and a maximum of eight. In 72 matched comparisons, Pulse produced a longer streak in 27, a shorter one in 26 and tied in 19. The same seeds recur across conditions. The higher total count under Pulse (50,406 versus 45,598) gives little evidence of a persistence advantage.

### Did record fragments benefit from attachment?

For each world's first observation of its best loss-free streak, we marked the first qualifying fragment and copied the world. In one branch the marked cells and their descendants lost adhesion. The other retained its usual dynamics. We summed living marked cells over 600 ticks. Panel 5, seed 11005 had no eligible event.

Across 143 comparisons, intact copies won 98, lost 41 and tied four. At tick 600, 13 intact and three detached copies still had marked cells. These retrospectively selected fragments may be unrepresentative.

| Replay | Seed | Streak | Intact cell-ticks | Detached cell-ticks |
|---|---:|---:|---:|---:|
| [Shoal](https://saridakisstamatischristos.github.io/PRIMORDIA/?record9=base) | 11005 | 8 | 138 | 347 |
| [Pulse](https://saridakisstamatischristos.github.io/PRIMORDIA/?record9=response) | 11001 | 8 | 79 | 16 |
| [Pulse without age expiry](https://saridakisstamatischristos.github.io/PRIMORDIA/?record9=free) | 11009 | 7 | 1,239 | 478 |

All six copies in these three examples lost their marked lineage by tick 600. Longer survival, heritable group traits and a reproducible advantage for those traits would strengthen the case for adaptation.

## Reproduce

Serve the repository with `python3 -m http.server 8111` and open http://localhost:8111/. Use Rust and recent Node.js for the following checks.

```sh
rustc --edition 2021 -O --test world.rs -o /tmp/tests
/tmp/tests
rustc --edition 2021 -O world.rs -o /tmp/world
/tmp/world pulse 8 11009 180000
for panel in $(seq 0 11); do
  for seed in $(seq 11001 11012); do
    /tmp/world pulse "$panel" "$seed" 180000
  done
done | sed 's/^DATA//' | diff -u <(tail -n +2 pulse.csv) -
node verify9.mjs all
node record9.mjs | diff -u pulse.json -
node record9.mjs free | diff -u free.json -
node record9.mjs response | diff -u response.json -
```

The loop uses Bash. Pass one seed to verify9.mjs for a shorter check. CSV columns give the world configuration, final state and aggregate counts, ordinary depth, loss-free counts and depth, state fingerprint and record sample. A zero record tick indicates an unavailable comparison. Each comparison reports descendant cell-ticks, final cell count, final connected groups containing marked cells and peak such groups. The earlier [Shoal guide](SHOAL.md) covers the habitat, control conditions and historical experiments.
