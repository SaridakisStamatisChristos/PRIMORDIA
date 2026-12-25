# Cleavage 17.0 plan, frozen before collection

Fresh sources 23001–23016. None has been run. Pilot sources 18002–18004 chose the settings and are excluded.

## The new ability

Earlier versions divide when bonds happen to fail. Here a cell can release a bond. Three heritable genes weigh its energy, its number of bonds and its developmental mark:

`drive = g0 × (energy − 90) / 32 + g1 × (2 × bonds − 3) + g2 × mark / 32`

Each cell above 16 picks one bonded neighbor, the one with the highest drive above 16. The bond opens only if both pick each other. All genes start at zero, which never releases anything. They mutate like the developmental genes, at 6% per birth, in steps of up to 12. Release costs nothing. No cell sees group size, chain depth or the score. The ability is off in every earlier experiment and their results are unchanged.

## Lines

Sixteen propagules of the first Relay pattern donor, 16 demes, 600 ticks, best four found the next generation. Each pair of lines shares founders and environments and differs only in whether release is enabled.

| Line | World | Score | Release | Generations |
|---:|---|---|---|---:|
| 0 | Relay | clean divisions, as in 16.0 | off | 200 |
| 1 | Relay | clean divisions, as in 16.0 | on | 200 |
| 2 | Trade-off | summed body-chain depth, as in 15.0 | off | 100 |
| 3 | Trade-off | summed body-chain depth, as in 15.0 | on | 100 |

## Assays, all in unseen environments

- **Chains.** 64 worlds of 2,000 ticks under the body rule of 15.0, for line 0, line 1, and line 1 with release disabled.
- **Meetings.** Line 1 against the same founder genomes with release genes set to zero, one basin, fast drainage, eight pairs, both sides, as in 16.0. The genes can mutate back.
- **Garden.** Lines 2 and 3 with role histories as in 16.0.

## Tests

One paired value per source, two-sided exact sign flips, one Holm family of six at .05.

1. Longest body chain, line 1 minus line 0
2. Longest body chain, line 1 with release minus without
3. Body cycles per world, line 1 minus line 0
4. Meetings, line 1 minus its zeroed twin
5. Share of divided groups, line 3 minus line 2
6. Share of committed cells with lifelong roles, line 3 minus line 2

An extinct line scores zero. Meetings need line 1.

## What would count

- **M4 for bodies met** if any unseen line 1 world has 20 consecutive body cycles, the criterion of 15.0 and 16.0. We also report sources, loss-free chains and line 0.
- **Controlled division** if tests 1 and 2 are positive after correction.
- **Controlled division pays in company** if test 4 is positive after correction.
- **Better division of labor** if test 5 is positive after correction.
- **Lifelong roles** if at least half of committed cells qualify, as in 16.0.

Of fifteen pilot runs with release enabled and evolved, one reached 20, with 22 cycles, and the others 10 to 19. M4 is therefore uncertain. Tests 4 to 6 were not piloted. Failed criteria are reported as failed.
