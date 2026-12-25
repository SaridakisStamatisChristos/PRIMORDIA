# PRIMORDIA 12.0 · Basin

[Play](https://saridakisstamatischristos.github.io/PRIMORDIA/) · [Experiment plan](PLAN12.md) · [Round data](basin12.csv) · [Donors](donors12.csv) · [Relay and earlier work](RELAY.md)

**Control lineages produced more successful group splits in both landscapes with pool exchange enabled.** In patchy basins the controls averaged 117.2 splits against 60.8 for descendants of groups that had shown division of labor. Changing the resource layout did not significantly change this gap.

## Explore the results

Open **12.0 results** to switch between successful splits and living cells. Expand **Replay a contest** to choose a source and starting position. A worker reconstructs the source, runs the competition and checks eight fingerprints before playback. Mint and gold identify ancestry throughout the replay. A control can develop division of labor later.

Try seed 16001 in the patchy landscape. The pattern lineage survives alone in both starting positions. Across all 186 patchy contests with exchange, that happened 60 times. Only the control survived 105 times, both survived 14 times and neither survived seven times. These descriptive counts include both positions for each source.

The four Basin options in the main condition picker start free-running worlds. The paired contests and serial transfers run separately in the results panel.

## What changed

- **Direct competition.** We searched 96 new source worlds for the first Relay pair from tick 24,000. The pattern donor had separate exporters and dividers. Its control had no recorded pattern. We matched by group size, age band and region. Seeds 16023, 16071 and 16085 yielded no match by tick 80,000. We reset the cells, retained genomes and put both lineages in one basin, swapping starting sides in a second run.
- **Complementary resources.** Cells can convert paired resources. Even sites offer uptake coefficients (3,3). Alternating 3 × 2 patches offer (6,0) or (0,6). Total nominal supply is equal across layouts. Local availability, uptake bias and integer rounding affect realized intake. We repeated each layout with pool exchange blocked. Other energy and carbon pathways remain available.
- **Serial transfers.** Every 400 ticks, up to six groups of at least two cells and age five are sampled uniformly without replacement, including mixed groups. Cells retain their locations, internal state, bonds and genomes in fresh basins. The census and activity history restart. Extinct populations stay extinct.
- **Selection over generations.** Descendants mutate and compete through eight rounds. Group eligibility creates a bottleneck favoring persistence as a group. No fitness score, cooperation bonus or preference for the activity pattern affects admission, metabolism or reproduction.

## Results

93 matched sources × four conditions × two starting positions = 744 contests and 5,952 round records. The table shows means per contest. Differences are pattern minus control. Successful splits require two or more surviving fragments that grow and contain young cells. We credit the single-ancestry parent. Mixed parents receive no split credit, although their cells contribute to final abundance. Final cells are counted before the last transfer.

| Endpoint | Condition | Pattern | Control | Difference | Raw p | Holm p |
|---|---|---:|---:|---:|---:|---:|
| Splits | Even | 65.022 | 109.33 | -44.306 | 0.0034879 | 0.034879 |
| Splits | Patchy | 60.817 | 117.24 | -56.419 | 0.00021754 | 0.0026105 |
| Splits | Even blocked | 68.204 | 104.36 | -36.156 | 0.024866 | 0.19893 |
| Splits | Patchy blocked | 74.398 | 105.84 | -31.446 | 0.053022 | 0.37115 |
| Splits | Patch effect | — | — | -12.113 | 0.34163 | 1 |
| Splits | Interaction | — | — | -16.823 | 0.31555 | 1 |
| Final cells | Even | 85.065 | 128.28 | -43.22 | 0.013371 | 0.12034 |
| Final cells | Patchy | 77.188 | 127.16 | -49.973 | 0.0029022 | 0.031924 |
| Final cells | Even blocked | 99.376 | 110.03 | -10.656 | 0.54678 | 1 |
| Final cells | Patchy blocked | 97.091 | 106.92 | -9.828 | 0.57784 | 1 |
| Final cells | Patch effect | — | — | -6.7527 | 0.72834 | 1 |
| Final cells | Interaction | — | — | -7.5806 | 0.72069 | 1 |

We averaged both positions within each source before applying two-sided exact sign flips. This assumes independent sources and sign symmetry under the null. The 12 planned tests share one Holm correction at 5%. Patch effect compares the lineage difference on patchy versus even terrain with exchange enabled. Interaction subtracts the same contrast with exchange blocked.

**Interpretation.** Relay showed that the tendency to recreate the pattern can travel through a genome. Basin found no competitive advantage for those donor lineages. Differences between donor genomes, founder sampling, drift and the group bottleneck could contribute. The experiment does not isolate a causal cost of cooperation or separate group selection from cell selection. The two interaction tests provide no clear evidence that pool exchange changed the effect of patchiness.

## Reproduce

```sh
rustc --edition 2021 -O --cfg arena12 --test world.rs -o /tmp/tests12
/tmp/tests12
rustc --edition 2021 -O --cfg arena12 world.rs -o /tmp/world12
for seed in $(seq 16001 16096); do /tmp/world12 arena "$seed"; done > /tmp/basin12.log
sed -n 's/^ARENA//p' /tmp/basin12.log | diff -u <(tail -n +2 basin12.csv) -
python3 stats12.py
node verify12.mjs 16001 16096
```

Use Bash for the comparison. PAIR and MISS lines give donor matches and unmatched sources. Modes 0–3 follow the four condition rows in order. Side 0 starts the pattern lineage on the left. A and B denote pattern and control ancestry. Each CSV row reports that round's splits, living cells, mature group-ticks, activity group-ticks, births, transferred cells and the pre-transfer fingerprint. Charts accumulate splits across rounds. The eighth transfer is recorded for completeness.

[Native campaign](https://github.com/SaridakisStamatisChristos/PRIMORDIA/actions/runs/51619702662) · [Full WebAssembly replay](https://github.com/SaridakisStamatisChristos/PRIMORDIA/actions/runs/51620215281)

`reproduce.py` reruns the main campaigns from 5.0 to 12.0 and the 4.0 reference worlds, comparing every row. For example, `python3 reproduce.py --panels x --seed 16001` checks one Basin source. Its header lists the panel letters. `rust-toolchain.toml` and `package-lock.json` pin the compiler and the browser test driver.

## License

[Apache License 2.0](LICENSE)
