# PRIMORDIA 10.0 · Loom

[Play](https://saridakisstamatischristos.github.io/PRIMORDIA/) · [Watch six repeats](https://saridakisstamatischristos.github.io/PRIMORDIA/?record10=roles) · [Watch 15 loss-free splits](https://saridakisstamatischristos.github.io/PRIMORDIA/?record10=long) · [Pulse and earlier](PULSE.md)

**A division of labor reappeared across six consecutive group transitions.** Both the original Pulse rules and the new Loom rules reached six. The longest loss-free chain reached 15 in a Pulse control. No world reached 20. The results leave open whether the pattern is heritable and beneficial to groups.

## Explore

The starting world is seed 12014 with frequent drainage and no fixed lifespan. We selected it after the experiment to show a repeated activity pattern. Choose **Map activity** and select a cell to inspect its recent exports and divisions. Open **10.0 results** to select any of the 128 worlds. Running to a record replaces the active world and checkpoint. The short replays and **Test responses** leave them intact.

In **Watch lineage**, choose **Parent activity** and **Child activity** to see when each group first exhibited the pattern. Mint marks exporters, gold marks dividers and grey includes cells doing both or neither. During the three split frames gold instead follows the next parent where known. Only qualifying fragments appear after separation.

### A lineage where cells changed activities

The [six-transition replay](loom.json) follows one branch in seed 12014. Cell 223149 appeared as a divider at tick 93,752 and an exporter at 93,858. Cell 223456 made the same switch between 93,892 and 93,962. These are temporary differences in activity. The simulation assigns no permanent reproductive or support roles.

## Rules and measurements

Three mutable coefficients start at zero. Each changes how a cell's existing developmental mark affects its division threshold, resource channel conductance or allocation between the two resource pools. Either sign can evolve. A daughter inherits the coefficients with a 6% mutation probability per coefficient, steps from −12 to 12 and bounds of ±64. No rule reads the measured pattern, cycle count or lineage success to decide cell behavior. See [loom.rs](loom.rs), [world.rs](world.rs) and [mosaic.rs](mosaic.rs).

* **Pattern** — A single-founder group aged at least five ticks has one cell that exported either resource on two or more ticks without dividing, and another that divided without exporting. The window covers up to 16 ticks. The observer counts successful divisions and actual outgoing transfers, including gross transfers if a cell also receives resources. It clears histories at splits and mergers. A group counts once, even if the behavior recurs.
* **Loss-free cycle** — All previous parent cell IDs survive separation. Within 65 ticks at least two fragments must simultaneously be at least five ticks old and exceed their separation sizes through births. Later cell loss is possible. Mergers interrupt tracking. See the [Pulse criterion](PULSE.md).
* **Repeat** — A qualifying regrown fragment of a patterned parent also exhibits the pattern at some point in its own history. It can do so before or after regrowth qualifies. Each qualifying fragment is counted separately. Six consecutive transitions connect seven groups. Shared cells, inherited material, local conditions and chance can all contribute.

## Matched campaign

[Raw data](loom.csv) · [Native runs](https://github.com/SaridakisStamatisChristos/PRIMORDIA/actions/runs/51593282560) · [Replay and matching](https://github.com/SaridakisStamatisChristos/PRIMORDIA/actions/runs/51593619366)

Each of 16 seeds (12001–12016) ran under eight conditions for 240,000 ticks without automatic age expiry. All 128 completed the time budget. They produced 95,197,783 births, 882,362 qualifying cycles and 204,999 loss-free cycles. The same seeds recur across conditions. The 9.0 campaign used different seeds and shorter runs.

| Panel | Rules | Drain interval | Median loss-free depth | Best loss-free depth | Repeated / eligible fragments | Best repeat depth |
|---:|---|---:|---:|---:|---:|---:|
| 0 | Pulse control | 16 | 4 | 8 | 6,366 / 9,531 | 5 |
| 1 | Full Loom | 16 | 5 | 8 | 5,930 / 9,371 | 5 |
| 2 | Division response disabled | 16 | 3 | 6 | 3,085 / 5,157 | 3 |
| 3 | Exchange disabled | 16 | 4 | 7 | — | 0 |
| 4 | Pulse control | 10 | 5.5 | 15 | 5,394 / 7,889 | 6 |
| 5 | Full Loom | 10 | 3.5 | 7 | 4,939 / 7,393 | 6 |
| 6 | Division response disabled | 10 | 3.5 | 7 | 2,740 / 4,239 | 3 |
| 7 | Exchange disabled | 10 | 4.5 | 8 | — | 0 |

The division control disables only the new threshold response. Disabling resource exchange makes the chosen pattern impossible by definition. That control still allows loss-free regrowth.

### Does regulation help?

At or after tick 120,000 the observer samples the first group newly showing the pattern. Two copies then run for 600 ticks. One keeps normal dynamics. In the other, the three new responses are silenced in the marked group and its descendants. Ordinary adhesion, resource exchange and earlier developmental rules remain available. No sample is taken if the pattern never appears in that interval.

In full Loom, 31 of 32 worlds yielded a sample. Normal regulation accumulated more descendant cell-ticks in 10 comparisons, fewer in 14 and the same number in seven. At the end, marked cells survived in 12 normal copies and 11 silenced copies. This test measures regulation of the marked lineage. It cannot isolate the effect of specialization itself. Every sampled Pulse control gave identical results in both branches, as expected.

### Does a parent's behavior predict its descendants' behavior?

[Matched observations](matched.tsv) · [Analysis](analyze10.py) · [Instrumentation](match10.py)

This follow-up compares the fraction of qualifying, loss-free fragments that exhibited the pattern depending on whether the parent had exhibited it. We stratified within each world by 10,000-tick block at regrowth, parent size at separation and fragment size at regrowth. The size bins are 1, 2–3, 4–7, 8–15 and so on, with 128 or more pooled. Each stratum contributes the smaller of the two sample counts as a common weight. A stratum with one parent category absent receives zero weight. The last two TSV columns sum weighted rates in each world. Dividing by the weight gives the corresponding standardized rates.

| Rules | Patterned parent | Other parent | Worlds with a positive difference / worlds with overlap |
|---|---:|---:|---:|
| Pulse | 65.01% | 25.56% | 31 / 32 |
| Full Loom | 61.89% | 25.55% | 32 / 32 |
| Division response disabled | 60.06% | 21.57% | 26 / 27 |

The association holds in each full Loom world. It also appears under Pulse. Five worlds with the division response disabled lacked overlap. The exchange control cannot yield patterned parents.

This is an exploratory association. The matching does not remove shared cells, shared habitat, group lifespan or genetic differences. A longer-lived group has more opportunity to show the pattern. Related observations overlap and the pooled rates weight high-activity worlds heavily. A stronger test would move descendants into independent environments, measure them over equal observation windows and require turnover of the original cells.

## Reproduction

Serve this directory with `python3 -m http.server 8111` and visit http://localhost:8111/. Rust, Node.js and Python 3 suffice for the experiment scripts. From the repository root in Bash, run the following.

```sh
rustc --edition 2021 -O --test world.rs -o /tmp/tests
/tmp/tests
rustc --edition 2021 -O world.rs -o /tmp/world
/tmp/world loom 5 12014 240000
node verify10.mjs all
node record10.mjs | diff -u loom.json -
node record10.mjs long | diff -u long10.json -
python3 analyze10.py
for seed in $(seq 12001 12016); do
  python3 match10.py "$seed"
done
```

Pass a single seed to verify10.mjs in place of all for eight trajectories. The WASM check compares aggregate counters, record checkpoints, activity at sampling, fingerprints and the paired assays. The replay generator traces qualifying fragments backwards, verifies surviving IDs at separation and checks activity snapshots in the selected lineage. The matching script builds an instrumented native copy in a temporary directory, verifies each full result row against loom.csv and emits MATCH lines in the column order of matched.tsv.

In loom.csv the first columns identify the panel, seed and engine flags. Generation is maximum cellular descent depth. Depth includes splits with losses. The lossFree and repeat columns apply progressively narrower criteria. Record tick and group refer to recurrence. The final nine fields identify the sample and give descendant cell-ticks, final cell count and final marked group count in each branch. A zero sample tick means no eligible comparison.
