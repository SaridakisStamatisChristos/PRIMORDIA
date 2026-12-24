# PRIMORDIA 6.1 · Faster estuary simulations

[Play](https://saridakisstamatischristos.github.io/PRIMORDIA/?tide=1) · [Extended data](extended.csv) · [Benchmark](speed.csv) · [300 archived replays and 36 new runs](https://github.com/SaridakisStamatisChristos/PRIMORDIA/actions/runs/51547271788)

Choose **Max** to run short adaptive batches with a live ticks-per-second counter. **+10,000 ticks** advances the current world and pauses. **Long runs** lets you reconstruct a selected record from its initial seed. Starting a record replaces the active world and in-memory checkpoint. Keep the tab visible and close dialogs to advance.

### Performance and correctness

One breadth-first queue now holds all components. Dense slots connect surviving cells to reusable census buffers. Only split sources require sorting. Motion reuses storage and solitary moves bypass the temporary group buffer. WebGL2 updates an allocated texture in place. Fast forward budgets about eight milliseconds for simulation per frame, adapting batch sizes to the device.

In a local Node.js 24.24.0 WASM benchmark, 144,000 simulation ticks took 13.601 seconds with 6.0 and 5.856 seconds with 6.1, a 2.32× throughput increase. Both builds ran 12,000 ticks per case across four seeds and three water regimes. Both were warmed up, the order alternated by seed, and all 12 paired fingerprints matched. This measures simulation throughput only. Rendering, device and browser scheduling affect live speed.

The optimized native binary also reproduced all 300 archived 6.0 CSV rows, including probe results, exactly. The evolutionary rules, timing and 20-cycle threshold are unchanged.

### Extended experiment

Twelve new seeds, 8201–8212, each ran in all three water regimes with attachment enabled. All 36 reached peak cellular depth 5,000. They recorded 18,580,139 births and 9,565 paired regrowth events. The earlier ten-cycle record still stands. The browser WASM build reproduced all 36 peak-depth checkpoints and final fingerprints.

| Panel | Water | Events | Maximum depth | Intact wins in 600-tick probes |
|---|---|---:|---:|---:|
| P | Calm | 506 | 6 | 3/12 |
| Q | Periodic | 5,334 | 9 | 6/12 |
| R | Frequent | 3,725 | 9 | 3/12 |

Events cluster strongly by seed. One frequent-tide world, 8208, supplied 2,630 of 3,725 events. Seed 8202 reached depth nine at tick 42,725 in periodic water. None reached 20. The paired probes used the original early sampling rule, so they cannot establish the fitness of late-generation collectives. These fresh seeds also differ from 6.0, precluding a causal comparison of run duration alone.

### Reproduce 6.1

Use the same toolchain as below. The extended CSV uses the estuary schema. The original J–O panels remain available. Running the driver without a panel filter also includes P–R.

```sh
git show 338d73ce125c087a0dba0db8b809c4268176b74e:world.wasm > /tmp/primordia6.wasm
node speed.mjs /tmp/primordia6.wasm
node verify61.mjs --all
python3 reproduce.py --panels PQR --jobs 4
rustc --edition 2021 -O world.rs
./world long 2 8202 8202
```

## PRIMORDIA 6.0 · Estuary archive

[Play](https://saridakisstamatischristos.github.io/PRIMORDIA/?tide=1) · [Explore ten cycles](https://saridakisstamatischristos.github.io/PRIMORDIA/?chain=1) · [Raw results](estuary.csv) · [Recorded frames](chain.json) · [5.0 archive](BASIN.md) · [4.0 archive](CLASSIC.md)

**One branch regrew through ten successive splits. No branch met the 20-cycle persistence threshold.** Detachment still tended to increase short-term descendant counts. A chain of successful fragments by itself cannot establish adaptation.

## In the basin

Inspect a site to pause and see its carbon, reserves, grip and enzyme traits. Grey stones indicate rock. Gold stones indicate a cell gripping rock. Switch to Sediment to see potential resources. During a surge the downstream boundary opens. Flow direction and countdown are displayed above the water.

**Compare adhesion** takes the selected group or the largest group if the selected site is empty. A worker reconstructs the untouched world from its seed and tick, checks for the group, copies the full state and runs two branches for 600 ticks. Inspect the chart of marked descendants without losing a checkpoint. Edited runs require a restart for comparison. Probes from very old worlds may take time. In the results panel, Compare seed 8101 reproduces the first periodic-tide sample.

**Replay ten cycles** shows actual cell locations and bonds immediately before separation, at separation and at confirmation. Gold identifies the next parent where known. The camera fits each cycle independently. The selected continuing branch represents only one path through the family. The 5.0 replay and controls run with estuary dynamics disabled. The original 4.0 sandbox has separate saves.

## Mechanics

* Flow rotates every 70 ticks. Periodic and frequent surges occupy the first seven ticks of a 137- or 53-tick period. Calm conditions retain ambient current but have no surges. Exposed upstream surfaces experience stronger surge forces. Downstream drift can wash boundary cells away.
* Grip, enzyme production and contact selectivity are inherited and mutable. Grip increases drag at rock sites. A bond transmits the resistance through the connected structure. Solitary cells can also anchor.
* Incoming sediment moves with surges and replenishes slowly. Enzyme activity releases carbon into the environmental field. Nearby cells can consume it. Grip and secretion can cost energy. Contact selectivity depends on expressed affinity and differences in inherited traits.
* Founders begin unbonded with zero traits and empty regulatory networks. Group membership, cycle depth and lineage labels never award energy or trigger reproduction. Cell decisions remain local. The model uses a discrete lattice, rigid translation between bond changes, environmental grazers and a fixed set of sensors. It does not resolve fluid mechanics.

## Experiment

[Native campaign on GitHub Actions](https://github.com/SaridakisStamatisChristos/PRIMORDIA/actions/runs/51543126887) · [Analysis checks](verify6.mjs) · [Observer and mechanics](world.rs) · [Estuary extensions](tide.rs)

Fifty seeds (8101–8150) crossed with three water conditions and two attachment settings yielded 300 worlds. Every world reached peak cell descent depth 1,000. Total births were 30,422,523, excluding the additional probes. Peak generation refers to one cell lineage. Both environment and observer settings matter when comparing to the earlier campaign.

| Water | Panels with / without bonds | Qualifying events with bonds | Max depth | Largest group | Intact wins / ties / losses | Marked line present at 600, intact / cut |
|---|---|---:|---:|---:|---:|---:|
| Calm | J / K | 1,207 | 8 | 116 | 14 / 0 / 36 | 3 / 12 |
| Periodic | L / M | 1,862 | 7 | 136 | 11 / 1 / 38 | 9 / 18 |
| Frequent | N / O | 4,042 | 10 | 142 | 14 / 0 / 36 | 7 / 13 |

All 150 no-bond controls recorded zero group cycles by construction. Frequent surges also provide more opportunities for physical fragmentation. Absolute event counts do not measure evolutionary success.

### Two distinct tests

1. **Cycle continuity.** The 5.0 rule is unchanged. A connected group of a single founder label aged at least five ticks splits. At least two fragments must simultaneously exceed their separation sizes with new births after reaching age five, within 65 ticks. Mergers interrupt tracking. Death or washout may cause a split. Recombination means a founder label is not a guarantee of genetic identity. The longest path, seed 8132 family 11, begins at tick 34215 and reaches depth ten at tick 34628. Two splits have three qualifying offspring. The frame generator checks the old cell IDs, fragment sizes, parents, depth and final native fingerprint.
2. **Paired lineage output.** In each bond-enabled world, starting at tick 1000, sample the first available single-founder group aged at least five with at least four cells, breaking ties by lowest active group ID. Copy every cell and its surroundings. In one copy block all bonds involving marked cells and their descendants from the next update. Other cells retain normal adhesion. Track the sum of living marked cells over 600 ticks. Intact groups won 39 comparisons, tied one and lost 110. At the endpoint, 19 intact and 43 cut lineages still had living cells. This measures a short-term effect of retaining adhesion in a sampled population. The two trajectories can diverge after intervention. It does not measure reproductive isolation, selection across generations or a fitness benefit of a specific morphology.

### CSV schema

Panel codes 0–5 are J–O in order. Masks combine estuary (128), calm (256), frequent (512) and no attachment (32). Tick and peakGeneration identify the stopping point. Washed counts exported cells. CarbonReleased sums sediment conversion. BondedTicks and cellTicks count cell exposures. Pairs counts qualifying splits, including events with more than two regrown fragments. RecordTick is the first time maximum depth was reached. Digest is a deterministic state checksum. SampleTick, body and size identify the initial probe. Both treatment blocks report descendant cell-ticks, final marked population, final number of groups with marked cells and peak number of such groups. Zero sampleTick means no probe was run.

## Reproduce

Serve the repository over HTTP using python3 -m http.server 8111. The compiled WASM is included. With Rust, recent Node.js and Python 3.10+ installed, run the following.

```sh
rustc --edition 2021 -O --test world.rs -o /tmp/tests && /tmp/tests
node verify5.mjs
node verify6.mjs --all
node record6.mjs > /tmp/chain.json && cmp chain.json /tmp/chain.json
python3 reproduce.py --panels N --seed 8132
python3 reproduce.py --panels JKLMNO --jobs 4
```

The driver caches verified rows at world boundaries. Without a panel filter it also runs the other campaigns. A single native run uses rustc --edition 2021 -O world.rs followed by ./world tide 4 8132 8132. The last two arguments are inclusive seeds. The verification workflow rebuilds Rust/WASM, compares the archived row and frames, and runs browser tests at desktop and mobile widths.
