# PRIMORDIA 22.0 · Release that listens to roles

[Frozen plan](PLAN22.md) · [Replication 21.0](REPLICATION21.md) · [Current version](README.md)

**The six-cell rule protects specialists by producing a different kind of controlled division, in which the signal that sets a cell's role usually outweighs the number of bonds.** Both the program and the rule are needed. We gave evolved release programs to the original founders, froze them, and crossed them with the body rule. The six-cell program under the six-cell rule kept 47.8% of groups divided. Swap the program, swap the rule, or remove its weight on the developmental mark, and 5% to 7% remained.

| Test, points of divided groups | n | Mean difference | 95% low | 95% high | Median | Sources up | Sources down | Raw p | Holm p |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Program: six-cell v four-cell program, six-cell rule | 36 | 41 | 30.2 | 51.7 | 52.1 | 31 | 3 | 1.69e-07 | 2.01e-07 |
| Rule: six-cell v four-cell rule, six-cell program | 36 | 42.3 | 32.6 | 52 | 50 | 32 | 3 | 1.3e-08 | 3.91e-08 |
| Link to the mark: kept v removed, six-cell rule | 36 | 43.1 | 32.5 | 53.7 | 54.4 | 32 | 3 | 1e-07 | 2.01e-07 |
| No sweep: release blocked v fixed four-cell program, four-cell rule | 36 | 31.2 | 24.6 | 37.8 | 29.4 | 35 | 0 | 5.82e-11 | 2.33e-10 |

One value per source, two-sided exact sign flips, one Holm family of four at 5%. The 36 sources are those of 21.0. All four tests passed.

## What each line kept

| Line | Divided groups % | Sources at 10%+ | With release disabled % | Mean mature group | Six-cell cycles per world | Generations with no score % |
|---|---:|---:|---:|---:|---:|---:|
| Four-cell program, four-cell rule | 2.3 | 3/36 | 5.5 | 2.51 | 0.5 | 0.0 |
| Four-cell program, six-cell rule | 6.8 | 7/36 | 10.4 | 3.00 | 39.5 | 45.6 |
| Six-cell program, four-cell rule | 5.5 | 4/36 | 5.9 | 2.68 | 10.1 | 0.0 |
| Six-cell program, six-cell rule | 47.8 | 28/36 | 50.9 | 4.26 | 109.6 | 0.0 |
| Six-cell program without mark, six-cell rule | 4.7 | 5/36 | 6.6 | 2.83 | 28.6 | 41.6 |

## How to read it

- **The loss needs no sweep.** Every founder carried the same frozen release program from the start, so specialists could not be displaced by lineages that gained release first. They still fell to 2.3%, against 33.5% with release blocked.
- **The program matters.** Under the same six-cell rule, the program that evolved there kept 41 points more than the one that evolved under the four-cell rule.
- **The rule matters too.** The same six-cell program kept 42 points less when four-cell bodies counted.
- **The weight on the mark matters.** The mark steers a cell's choice of reserve. Setting only that weight to zero cost 43 points.

**What differs between the programs** (not planned). The weight on the mark was larger than the weight on bonds in 31 of 36 six-cell programs and in 7 of 36 four-cell programs. Many four-cell programs had a sizeable mark weight too, so the balance differs and not its mere presence.

A bond opens only if both cells are willing. When the mark outweighs the bond count, a cell whose mark points the wrong way tends to refuse, which should keep cells of opposite roles together. This follows from the rule in the code. We did not measure which bonds opened.

| Six-cell program, six-cell rule | Sources | Divided groups % | Mark removed % | Program under four-cell rule % |
|---|---:|---:|---:|---:|
| Absolute mark weight 32 or more | 26 | 54.2 | 2.3 | 3.3 |
| Below 32 | 10 | 31.2 | 11.0 | 11.3 |

The split at 32 was planned and has no test. Sources with a stronger link to the mark kept more specialists and lost more of them when it was removed.

**The score did not select against specialists** (not planned). In the first 20 generations the worlds chosen as parents had slightly more divided groups than average in every line, by 0.4 to 0.8 points in the lines that lost them and 3.2 in the line that kept them. The loss therefore seems to arise inside the worlds and not from the choice of parents.

## Limits

- Removing the weight on the mark also changes how much release happens and how large bodies are, 2.8 cells against 4.3. The test shows that the weight is needed. It does not show that protecting complementary pairs is the whole reason.
- In the two lines that lost specialists under the six-cell rule, 42% to 46% of generations had no world that scored, so breeding was then random. Part of their loss may be drift.
- The question came from a pattern seen in the 21.0 data, and these are the same sources. This explains that result and is not an independent replication.
- Programs were tested in founders of the lineage they evolved in. They may not work in others.

## By source

| Source | Six-cell program (energy, bonds, mark) | Founders | Four, four | Four, six | Six, four | Six, six | Six without mark, six |
|---|---|---:|---:|---:|---:|---:|---:|
| 31001 | [0, 11, 5] | 13.0 | 4.6 | 0.0 | 29.3 | 0.0 | 0.0 |
| 31002 | [22, 39, 59] | 15.2 | 0.1 | 0.0 | 0.0 | 57.5 | 0.0 |
| 31007 | [0, 17, -35] | 45.4 | 7.3 | 0.2 | 0.5 | 8.0 | 0.5 |
| 31008 | [11, 33, -59] | 10.6 | 0.0 | 0.2 | 0.0 | 44.9 | 0.0 |
| 31012 | [-2, 9, 3] | 34.8 | 0.0 | 11.7 | 34.0 | 69.8 | 0.1 |
| 31014 | [1, 44, 49] | 13.8 | 0.1 | 0.1 | 0.0 | 71.0 | 5.5 |
| 31015 | [2, 40, -43] | 41.4 | 0.4 | 0.0 | 0.3 | 81.8 | 16.6 |
| 31019 | [55, 52, -3] | 11.2 | 0.0 | 0.0 | 0.0 | 0.0 | 0.1 |
| 31020 | [8, 41, 54] | 66.2 | 2.8 | 1.3 | 0.3 | 57.6 | 0.3 |
| 31026 | [5, 19, 45] | 52.0 | 2.0 | 0.0 | 0.1 | 40.2 | 0.0 |
| 31027 | [5, 23, -29] | 32.4 | 0.2 | 0.1 | 0.0 | 76.3 | 0.0 |
| 31031 | [3, 38, 58] | 47.3 | 9.9 | 5.9 | 2.5 | 33.3 | 1.6 |
| 31032 | [10, 37, -50] | 33.5 | 0.0 | 0.0 | 0.0 | 38.0 | 0.0 |
| 31037 | [10, 30, -53] | 35.9 | 0.2 | 0.9 | 0.0 | 60.2 | 0.0 |
| 31038 | [8, 59, 63] | 69.0 | 0.1 | 0.2 | 0.0 | 68.4 | 0.4 |
| 31039 | [5, 45, -45] | 41.3 | 2.7 | 0.0 | 0.0 | 57.6 | 1.3 |
| 31043 | [2, 50, -48] | 25.2 | 1.0 | 0.0 | 0.0 | 87.7 | 0.1 |
| 31045 | [5, 13, -8] | 22.0 | 18.7 | 0.0 | 49.5 | 66.3 | 14.2 |
| 31046 | [15, 48, 63] | 65.6 | 0.0 | 2.1 | 0.0 | 51.2 | 0.0 |
| 31047 | [13, 44, 57] | 62.3 | 14.7 | 0.1 | 0.0 | 72.6 | 0.2 |
| 31051 | [14, 39, -57] | 16.4 | 0.0 | 0.0 | 0.0 | 68.3 | 0.0 |
| 31056 | [-1, -50, 53] | 62.8 | 11.3 | 11.2 | 82.0 | 81.9 | 28.2 |
| 31057 | [3, 31, 55] | 12.2 | 0.6 | 0.0 | 0.0 | 4.8 | 0.0 |
| 31058 | [0, 31, 31] | 26.9 | 0.0 | 0.0 | 0.0 | 48.8 | 0.0 |
| 31060 | [-2, 9, 21] | 19.4 | 0.0 | 1.4 | 0.2 | 0.0 | 33.0 |
| 31062 | [-3, 12, -30] | 16.9 | 0.0 | 0.1 | 0.0 | 3.0 | 62.1 |
| 31064 | [6, 45, -61] | 11.8 | 0.0 | 30.8 | 0.0 | 57.5 | 0.0 |
| 31066 | [1, 16, -40] | 26.6 | 0.0 | 51.4 | 0.0 | 2.6 | 0.0 |
| 31067 | [3, 32, 46] | 50.1 | 5.7 | 0.0 | 0.0 | 55.1 | 0.1 |
| 31069 | [9, 36, 52] | 43.4 | 1.4 | 0.0 | 0.0 | 64.2 | 5.4 |
| 31070 | [11, 31, 39] | 24.7 | 0.0 | 0.0 | 0.0 | 38.2 | 0.0 |
| 31071 | [2, 35, -38] | 22.2 | 0.1 | 48.6 | 0.0 | 74.5 | 0.0 |
| 31072 | [10, 24, 24] | 29.4 | 0.4 | 31.4 | 0.0 | 1.4 | 0.0 |
| 31081 | [8, 23, 31] | 28.6 | 0.0 | 46.8 | 0.0 | 46.8 | 0.1 |
| 31088 | [1, 51, -56] | 43.5 | 0.1 | 0.0 | 0.0 | 69.8 | 0.0 |
| 31089 | [13, 40, 58] | 55.3 | 0.1 | 0.0 | 0.0 | 61.0 | 0.0 |

## Reproduce

```sh
FLAGS="--cfg arena12 --cfg primordia13 --cfg primordia14 --cfg primordia15 --cfg primordia16 --cfg primordia17 --cfg primordia18 --cfg primordia19 --cfg primordia20 --cfg primordia21 --cfg primordia22"
rustc --edition 2021 -O $FLAGS --test world.rs -o /tmp/tests22
/tmp/tests22
python3 stats22.py
python3 reproduce.py --panels '^' --jobs 4
```

A source takes about five minutes on one core. All 36 founder assays match the archive of 21.0.

**Data.** [Assays](assay22.csv) · [Generations](select22.csv). Lines are numbered as in the [plan](PLAN22.md), with 4 for the founders. Assays are 0 as bred and 2 release disabled.
