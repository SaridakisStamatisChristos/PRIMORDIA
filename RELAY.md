# PRIMORDIA 11.0 · Relay

[Play the simulation](https://saridakisstamatischristos.github.io/PRIMORDIA/) · [Loom and earlier experiments](LOOM.md) · [Initial trials](confirmation11.csv) · [Independent repeat](replication11.csv)

Choose **11.0 results** to compare transfers and download the data. The live basin retains the Loom dynamics. Relay changes how we test inheritance and reproduction. Cells receive no assigned roles or reward for the measured pattern.

**A tendency to recreate division of labor travels through a single simulated genome. We found no reliable increase in successful group reproduction.** In the independent repeat, 173 of 244 clonal trials from pattern donors met the persistence threshold, compared with 105 of 244 matched controls. This difference survived correction for all 16 comparisons. The smaller first sample was inconclusive for clones. Intact and reset persistence passed in both samples.

## Independent repeat

61 of 64 source worlds yielded pairs. Seeds 15018, 15036 and 15047 reached tick 80,000 without a match. Each arm has 244 trials per mode. Return and persistence are fractions. Reproduction rows give mean event counts over 1,200 ticks, including early extinctions.

| Transfer | Outcome | Pattern | Control | Difference | Raw p | Holm p |
|---|---|---:|---:|---:|---:|---:|
| Intact | Return | 0.78689 | 0.68033 | 0.10656 | 0.054122 | 0.4871 |
| Intact | 292+ ticks | 0.62295 | 0.39754 | 0.22541 | 0.00064112 | 0.0076934 |
| Intact | Reproductions | 48.77 | 57.398 | -8.627 | 0.21184 | 1 |
| Intact | Loss-free | 14.172 | 20.279 | -6.1066 | 0.27022 | 1 |
| Reset | Return | 0.82787 | 0.68033 | 0.14754 | 0.00481 | 0.0481 |
| Reset | 292+ ticks | 0.65164 | 0.39754 | 0.2541 | 0.00027196 | 0.0035355 |
| Reset | Reproductions | 51.68 | 59.762 | -8.082 | 0.21952 | 1 |
| Reset | Loss-free | 15.844 | 19.459 | -3.6148 | 0.56146 | 1 |
| Single | Return | 0.63115 | 0.5 | 0.13115 | 0.0010831 | 0.011914 |
| Single | 292+ ticks | 0.48361 | 0.27049 | 0.21311 | 6.9432e-05 | 0.00097205 |
| Single | Reproductions | 36.086 | 35.959 | 0.12705 | 0.97624 | 1 |
| Single | Loss-free | 10.795 | 10.889 | -0.094262 | 0.98423 | 1 |
| Clone | Return | 0.90164 | 0.71311 | 0.18852 | 4.9442e-05 | 0.00074163 |
| Clone | 292+ ticks | 0.70902 | 0.43033 | 0.27869 | 1.0395e-06 | 1.6632e-05 |
| Clone | Reproductions | 55.311 | 62.951 | -7.6393 | 0.20248 | 1 |
| Clone | Loss-free | 16.172 | 20.705 | -4.5328 | 0.38319 | 1 |

## Initial sample

30 of 32 sources yielded pairs. Seeds 14009 and 14027 had no match. The 720 original records matched all 19 original fields on rerun. Adding clones gave 960 trials. Initial recurrence results were inspected before choosing the testing family. The [replication plan](REPLICATION.md) preceded the independent repeat. The earlier discovery pilot in relay.csv is separate.

| Transfer | Outcome | Pattern | Control | Difference | Raw p | Holm p |
|---|---|---:|---:|---:|---:|---:|
| Intact | Return | 0.825 | 0.7 | 0.125 | 0.013916 | 0.18091 |
| Intact | 292+ ticks | 0.575 | 0.35833 | 0.21667 | 0.0024872 | 0.037308 |
| Intact | Reproductions | 62.9 | 55.425 | 7.475 | 0.61654 | 1 |
| Intact | Loss-free | 32.717 | 22.442 | 10.275 | 0.54548 | 1 |
| Reset | Return | 0.88333 | 0.76667 | 0.11667 | 0.098724 | 1 |
| Reset | 292+ ticks | 0.68333 | 0.35833 | 0.325 | 1.5259e-05 | 0.00024414 |
| Reset | Reproductions | 69.358 | 55.6 | 13.758 | 0.36506 | 1 |
| Reset | Loss-free | 36.733 | 21.875 | 14.858 | 0.18838 | 1 |
| Single | Return | 0.625 | 0.59167 | 0.033333 | 0.66724 | 1 |
| Single | 292+ ticks | 0.44167 | 0.325 | 0.11667 | 0.1225 | 1 |
| Single | Reproductions | 42.283 | 42.45 | -0.16667 | 0.98313 | 1 |
| Single | Loss-free | 19.833 | 17.433 | 2.4 | 0.52695 | 1 |
| Clone | Return | 0.93333 | 0.83333 | 0.1 | 0.10938 | 1 |
| Clone | 292+ ticks | 0.68333 | 0.44167 | 0.24167 | 0.0071869 | 0.10062 |
| Clone | Reproductions | 66.933 | 61.992 | 4.9417 | 0.65664 | 1 |
| Clone | Loss-free | 34.117 | 25.842 | 8.275 | 0.41351 | 1 |

## What the tests measure

From tick 24,000 we select the first qualifying pair of single-root groups aged at least five ticks, matched on size (3–10 cells), age band and region. One currently has a dedicated exporter and a separate divider. The other has no recorded pattern. Each pair enters four fresh environments under identical rules. The two arms run separately.

- **Intact** retains cell state and relative positions, clearing history and ancestry labels.
- **Reset** rebuilds cells from their genomes at the same relative positions, clearing bonds and internal state.
- **Single** samples one reset cell per donor and environment.
- **Clone** repeats that sampled genome in a horizontal row of the donor's size. Both arms share placement and starting state. The genome is the only donor-specific input that differs within this comparison.

Return requires replacement of all founders by tick 600 with survivors, followed by any qualifying group with both activities during ticks 617–1,200. Persistence requires at least 292 of those 584 ticks in total. Different groups can contribute across ticks. This measures a population's tendency to recreate the pattern, not uninterrupted inheritance by a single group. The result supports genome-mediated transmission within this model. It does not estimate quantitative genetic heritability or identify a causal allele.

Successful reproduction counts splits with at least two surviving fragments that reach age five, exceed their initial size and contain young cells within the observer's 65-tick window. Loss-free additionally requires all parent cells to survive separation. These are counts across the donor's entire descendant population, not per-parent rates. Donors were selected observationally. Direct competition, selection across serial transfers and a causal fitness benefit of specialization remain open. A nonsignificant difference does not establish equivalence.

## Inference and reproduction

Each source contributes one paired contrast averaged across four environments. Exact two-sided sign flips assume independent sources and sign symmetry under the null. Holm correction controls the 16 comparisons separately in each sample at 5%. We did not pool samples. The four environments are repeated measurements.

Run `python3 stats11.py` and `python3 stats11.py --fresh`. To regenerate raw rows, run the following in a disposable copy because fitness11.py instruments relay.rs in place.

```sh
python3 fitness11.py
rustc --edition 2021 -O world.rs
for seed in $(seq 14001 14032) $(seq 15001 15064); do
  ./world relay "$seed"
done > trials.log
```

Strip the DATA prefix and compare in seed, environment, mode and arm order with the two CSV files excluding headers. MISS marks unmatched worlds. Arm 0 is the pattern donor, arm 1 the control. Modes 0–3 follow the order above. [Initial run](https://github.com/SaridakisStamatisChristos/PRIMORDIA/actions/runs/51617236310) · [Replication](https://github.com/SaridakisStamatisChristos/PRIMORDIA/actions/runs/51617452402) · [Re-export of seeds 15033–34 and 15053–54](https://github.com/SaridakisStamatisChristos/PRIMORDIA/actions/runs/51617518646).
