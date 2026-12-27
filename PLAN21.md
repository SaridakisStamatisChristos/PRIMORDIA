# Replication 21.0 plan, frozen before collection

20.0 completed a two-by-two design, body rule by bond release, on 12 sources seen before. It found that release destroys division of labor under the four-cell rule. It could not show that the six-cell rule protects against release specifically (8 of 12 sources, Holm p 0.15). This plan breeds **all four lines on new sources**.

## Sources

Seeds 31001 upward, none used before. Each is bred as stage one of 18.0: trade-off world, no release, four-cell rule, 100 generations, then measured in 32 unseen worlds of 1,000 ticks. **The first 36 with at least 10% divided groups enter**, up to seed 31120. If fewer than 36 enter by then, all that did are analyzed. Later passers that finish by accident of parallel running are dropped.

Thirty-six was chosen by resampling the 12 differences of 20.0. The protection test then has about 96% power for the effect seen there, 73% if the true effect is 0.7 of it, and 28% if it is half. The first of these is optimistic, because 20.0 is also where the effect was noticed.

**There is no extension.** The number of sources does not depend on results, no result is analyzed before collection ends, and no sources are added afterward to settle a borderline test.

## Lines

| Line | Parent needs | Each fragment needs | Release |
|---:|---:|---:|---|
| 0 | 4 cells | 2 | on, genes start at zero |
| 5 | 4 | 2 | off |
| 1 | 6 | 3 | on, genes start at zero |
| 3 | 6 | 3 | off |

All four start from the same founders and run 100 more generations with shared draws and environments, by the code of 18.0 and 20.0. Assays are as in 18.0: as bred, exchange cut, and release disabled where it was on. The eight-cell line and the meetings are left out.

## Tests

Share of mature groups holding both specialists, as bred. One value per source, two-sided exact sign flips, one Holm family of three at .05. An extinct line scores zero.

1. Line 5 minus line 0. Release under the four-cell rule.
2. Line 1 minus line 0. Body rule with release available.
3. (Line 5 minus line 0) minus (line 3 minus line 1). Does release cost more under the four-cell rule?

## What would count

- **The loss replicates** if line 5 averages at least 10% divided groups, reaches 10% in at least half of the sources, and test 1 is positive after correction.
- **Larger bodies keep specialists when release is available** if test 2 is positive after correction.
- **Larger bodies protect against release specifically** if tests 1 and 3 are both positive after correction.
- If test 3 fails, the paper will not claim specific protection.

Test 3 compares percentage points. Line 5 bounds how much the four-cell lines can lose, so if its share is lower than line 3's the test is conservative.

Differences are also reported with approximate 95% intervals. The new sources are analyzed alone. Any figure that pools them with 18.0 and 20.0 is labeled as pooled and is not a test.

## Checks before freezing

Run on the old source 24002, the program reproduced all 400 generation rows and 11 assay rows archived for these lines in 18.0 and 20.0. No seed from 31001 upward has been run.

## Limits set in advance

Sources are again screened for having specialists. The code, world and authors are the same, so this repeats the finding on new evolutionary histories and does not test another simulator.
