# Why did pattern lineages leave fewer groups?

**The observed deficit is concentrated in population size and time spent in mature groups.** In a pooled exploratory comparison across 732 fresh matched sources, pattern ancestry averaged 81.0 successful splits and controls 93.7. Each 1,000 mature group-ticks yielded 3.05 and 3.00 successful splits respectively. Pattern descendants accounted for 247,040 cell-ticks against 281,373 and 26,567 mature group-ticks against 31,199. A group of five contributes one group-tick and five cell-ticks per tick.

The original gap of 56.4 splits in patchy environments was unusually large. The three fresh estimates were 3.95, 20.65 and 8.99 fewer splits. None independently passed its planned family correction. The result is consistent with fewer opportunities to reproduce. Why those lineages occupy less of the basin remains open. Selection of donor genomes, competition and demographic drift are still confounded with the ancestry label.

## Design

[Original Basin release](README.md) · [First plan](FITNESS-PLAN.md) · [Trade-off plan](TRADEOFF-PLAN.md) · [Confirmation plan](EXPOSURE-PLAN.md)

All trials use complementary patches, the same matched donors within a source and both starting positions. Over 3,200 ticks we compare the six-group standard, uninterrupted competition, transfer of every mature group and standard transfer with pool exchange disabled. All mature removes the cap but retains the maturity filter. Continuous also removes environmental resets. Blocking exchange suppresses the export component of the activity measure. None of these interventions assigns roles or awards points for cooperation. The source world is the sampling unit. A is ancestry of the original pattern donor, B the control. Either ancestry can subsequently change activity.

Across 768 new seeds, 732 yielded pairs, giving 5,856 contests. The separate 96-source calibration matched all 372 patchy contests from v12 for active and blocked exchange on both sides. Checked fields include cumulative successful splits, mature group-ticks, activity ticks, final cells and first-round splits and group-ticks. Calibration is excluded from new estimates.

## Final confirmation, 369 of 384 sources

[Run](https://github.com/SaridakisStamatisChristos/PRIMORDIA/actions/runs/51669010127) · [Data](confirmation.csv)

Standard splits averaged 84.88 vs 93.87. The pooled rate per thousand group-ticks was 3.076 vs 3.016. Decomposing the difference in mean splits as time difference × average rate plus rate difference × average time gives −10.77 and +1.78. This is arithmetic attribution, not an intervention on time. No planned contrast passed the 5% Holm threshold. Neither the cap nor exchange is established as the cause.

| Outcome | A minus B or change vs standard | Raw p | Holm p |
|---|---:|---:|---:|
| Standard splits | -8.99187 | 0.203152 | 0.609455 |
| Mature group ticks | -3534.76 | 0.0866689 | 0.433345 |
| Continuous vs standard | -5.44986 | 0.284114 | 0.609455 |
| All mature vs standard | -3.04201 | 0.555579 | 0.609455 |
| Blocked vs standard | -10.1314 | 0.108062 | 0.433345 |

## Independent trade-off tests, 271 of 288 sources

[Run including calibration](https://github.com/SaridakisStamatisChristos/PRIMORDIA/actions/runs/51668745008) · [Data](tradeoff.csv)

Only the activity fraction differed reliably. The donor label still predicted division of labor. Larger groups, fewer attempts per mature group-tick and better success per attempt did not replicate reliably. Splits are means. Remaining summaries are medians across source ratios. Positive and negative counts omit ties. We count successful splits credited to a single-ancestry parent. Attempt counts include qualifying separations before the growth check. Near a transfer, fragments can run out of observation time.

| Outcome | Pairs | A higher | B higher | A | B | Raw p | Holm p |
|---|---:|---:|---:|---:|---:|---:|---:|
| Splits | 271 | 91 | 138 | 75.024 | 95.6753 | 0.0221598 | 0.0886391 |
| Group size | 271 | 143 | 128 | 5.34217 | 5.2017 | 0.395122 | 0.790244 |
| Attempts per group-tick | 271 | 135 | 136 | 0.0228243 | 0.0227727 | 1 | 1 |
| Success per attempt | 271 | 102 | 127 | 0.118721 | 0.123596 | 0.112549 | 0.337647 |
| Activity fraction | 271 | 206 | 65 | 0.178184 | 0.0839633 | 2.99142e-18 | 1.49571e-17 |

## Initial follow-up, 92 of 96 sources

[Run](https://github.com/SaridakisStamatisChristos/PRIMORDIA/actions/runs/51668553978) · [Data](fitness.csv)

| Outcome | A minus B or change vs standard | Raw p | Holm p |
|---|---:|---:|---:|
| Standard | -3.94565 | 0.765057 | 1 |
| Continuous | 4.19565 | 0.595048 | 1 |
| All mature | -4.47283 | 0.639711 | 1 |
| Blocked | -17.5054 | 0.17904 | 1 |
| Continuous vs standard | 8.1413 | 0.478019 | 1 |
| All mature vs standard | -0.527174 | 0.956063 | 1 |
| Blocked vs standard | -13.5598 | 0.29783 | 1 |
| First splits | 0.233696 | 0.789931 | 1 |
| First group ticks | -113.592 | 0.626806 | 1 |
| Group ticks | -2381.2 | 0.540489 | 1 |
| Cell ticks | -19184.2 | 0.560122 | 1 |
| Attempts | -91.4783 | 0.405596 | 1 |

## Exploratory pooled analysis

These post hoc 95% percentile intervals use 10,000 resamples of whole sources, without multiple-comparison adjustment. They do not supersede the confirmation tests. The first-round gap precedes transfer. Changes vs standard all span zero. Rate is the difference of aggregate splits per 1,000 mature group-ticks. A difference near zero does not establish equivalence.

| Outcome | Difference | Low | High |
|---|---:|---:|---:|
| Splits | -12.6742 | -22.8868 | -2.8495 |
| Group ticks | -4632.125 | -7562.1299 | -1785.8695 |
| Rate | 0.0463 | -0.0868 | 0.1733 |
| Cell ticks | -34332.5656 | -56900.8585 | -11520.1924 |
| First splits | -1.2213 | -2.0082 | -0.4207 |
| Continuous | 4.0601 | -2.8977 | 11.4461 |
| All mature | 2.6202 | -4.1388 | 9.708 |
| Blocked | -4.8292 | -13.1299 | 3.6251 |

## Reproduction

Run in a disposable checkout with Python 3, NumPy, GCC, Rust and Bash. The analysis scripts validate the complete matched seed sets. An exact two-sided sign flip assumes independent sources with symmetric differences under the null. The final group-time test uses one million random sign flips. The four ratio tests use exact paired signs. Each stage has its own Holm family.

```bash
g++ -std=c++17 -O3 signflip.cpp -o signflip
python3 fitness.py
python3 tradeoff.py
python3 exposure.py
python3 confirm.py
python3 pooled.py
bash instrument.sh
./study arena 19001
```

The workflows specify source ranges. Remove the FIT prefix and sort by seed, mode, side and arm. Modes 0–3 correspond to standard, continuous, all mature and blocked. Arm 0 is A. Member ticks count cells belonging to mature single-ancestry groups. Group ticks count these groups. Activity ticks count those displaying both roles. Births count newborns present after each step. The instrumentation adds counters to a temporary source copy. Production dynamics are unchanged.
