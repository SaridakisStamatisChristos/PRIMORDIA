# Bodies 15.0 plan, frozen before collection

Fresh sources 21001–21016. None has been run. Pilot sources 18002–18004 chose the settings and are excluded.

## Body rule

14.0 passed 20 cycles with parents of two cells. A **body cycle** is stricter. The parent has at least four cells and is at least five ticks old, at least two fragments have two or more cells, and at least two of those regrow as before within 65 ticks. Any other split ends the chain. The rule changes what is recorded and never what cells do.

## Lines

As in 14.0: 16 demes, four reset founders, 600 ticks, best four demes found the next generation, only genomes pass. The score is the summed chain depth.

| Line | World | Chains scored by | Generations |
|---:|---|---|---:|
| 0 | Relay | none, parents random | 200 |
| 1 | Relay | original rule | 200 |
| 2 | Relay | body rule | 200 |
| 3 | Trade-off | body rule | 100 |
| 4 | Trade-off, half of founders hand-built specialists | body rule | 100 |
| 5 | As line 4, exchange blocked | body rule | 100 |

## Assays, all in unseen environments

- **Chains.** Lines 0–2, 64 worlds of 2,000 ticks, body rule for all. We also record why chains end.
- **Rivals.** Line 2 against line 0, 3,000 ticks without transfers, eight pairs, both sides, with and without bonds, under standard and fast drainage. Bonds anchor cells during drainage, so fast drainage is where bodies should matter most. Endpoint: cells summed over ticks 1,501–3,000.
- **Garden.** Lines 3–5, 32 demes, exchange on and off.

## Tests

One paired value per source, two-sided exact sign flips, one Holm family of eight at .05.

1. Longest body chain, line 2 minus line 0
2. Longest body chain, line 2 minus line 1
3. Body cycles, line 2 minus line 1
4. Rivals in fast drainage with bonds, line 2 minus line 0
5. Test 4 minus the same without bonds
6. As test 5 in standard drainage
7. Line 3 body cycles, exchange on minus off
8. Share of divided groups, line 4 minus line 5

An extinct line scores zero. Rivals need both lines.

## What would count

- **M4 for bodies** if any unseen line 2 world has 20 consecutive body cycles.
- **M6** if tests 4 and 5 are both positive after correction.
- **M5** if test 7 is positive after correction and at least 10% of line 3 groups are divided on average.
- **M5 retained only** if test 8 is positive after correction and at least 10% of groups are divided in at least half of the sources. 14.0 showed that one source can carry an average.

Pilots reached body chains of 6 to 9, so we expect M4 for bodies to fail. In pilots most chains ended when a body shed single cells. M6 varied between pilot sources. Failed criteria are reported as failed.
