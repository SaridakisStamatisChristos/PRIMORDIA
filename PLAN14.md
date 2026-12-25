# Threshold 14.0 plan, frozen before collection

Fresh sources 20001–20020. None has been run. Pilot sources 18002–18005 chose the settings and are excluded.

## Lines

Each source supplies its first Relay pattern donor. Lines use the 13.0 procedure: 16 demes, four reset founders per deme, 600 ticks, best four demes found the next generation, only genomes pass.

| Line | World | Score | Generations |
|---:|---|---|---:|
| 0 | Relay | none, parents random | 100 |
| 1 | Relay | successful splits | 100 |
| 2 | Relay | sum of chain depth over successful splits | 200 |
| 3 | Trade-off | paired reactions | 100 |
| 4 | Trade-off | paired reactions, half of founders hand-built specialists | 100 |
| 5 | Trade-off, exchange blocked | as line 4 | 100 |

In the trade-off world returns are convex. An even split of effort makes 6 quarter units of each reserve per tick, full commitment makes 24 of one. Hand-built specialists are a positive control for what the physics allows. They are not evolved.

## Assays, all in unseen environments

- **Chains.** Lines 0–2, 64 worlds of 2,000 ticks each.
- **Rivals.** Line 1 against line 0 in one basin for 3,000 ticks with no transfers or score. Eight pairs, both sides, with bonds and with bonds disabled for everyone. Endpoint: cells summed over ticks 1,501–3,000.
- **Garden.** Lines 3–5 and both hand-built types, 32 demes, exchange on and off. A mature group is divided if it holds one cell with allocation ≥24 and one ≤−24.

## Tests

One paired value per source, two-sided exact sign flips, one Holm family of eight at .05.

1. Longest chain, line 2 minus line 0
2. Longest chain, line 2 minus line 1
3. Rivals with bonds, line 1 minus line 0
4. Rivals without bonds, line 1 minus line 0
5. Test 3 minus test 4
6. Line 3 reactions, exchange on minus off
7. Share of divided groups, line 4 minus line 5
8. Line 4 reactions, exchange on minus off

An extinct line scores zero. Rivals need both lines.

## What would count

- **M4 met** if any unseen line 2 world has 20 consecutive cycles, the criterion since 5.0. We report how many sources and worlds pass, loss-free chains, and lines 0 and 1. Chains seen during selection do not count.
- **M6 group-level** if tests 3 and 5 are both positive after correction. The 13.0 duels passed groups between rounds, which could itself reward splitting.
- **M5 met** if test 6 is positive after correction and at least 10% of line 3 groups are divided on average.
- **M5 retained only** if tests 7 and 8 are positive after correction. This would show that selection keeps a division of labor supplied by hand, not that one evolved.

Pilots suggest M5 will fail and M6 is uncertain. Failed criteria are reported as failed.
