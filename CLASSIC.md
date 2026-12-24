# PRIMORDIA 4.0

[Play](https://saridakisstamatischristos.github.io/PRIMORDIA/classic.html) · [Watch two successive splits](https://saridakisstamatischristos.github.io/PRIMORDIA/?replay=150) · [Restart that world](https://saridakisstamatischristos.github.io/PRIMORDIA/?seed=7281&silent=1&disabled=64)

Can a group of cells acquire a life cycle? The Rust/WASM engine handles individual cells, reproduction and breakable springs. The JavaScript simulation layer adds 12 mutable developmental genes. Contact, strain, energy and local signals can affect a cell’s state, adhesion, metabolism and movement. Daughters can inherit unequal states. Attached neighbors can exchange energy if both express channels. Transfer loses 4%. The WebGL2 view highlights energy flow. Open the Lab to inspect a group or scrub through a recorded lineage.

Founders in these experiments have no attachments, an empty expandable controller and zero social and developmental gene values. They still have inherited individual foraging, movement and predation rules. No assigned roles, collective fitness bonus or scheduled group splits are used.

## First experiment

1. Open silent seed 937. Leave the environment untouched. Introducing a genome or changing a slider changes the experiment.
2. Open **Lab → Accelerate evolution** and run three simulated minutes. A dedicated worker runs the copy as fast as the device permits. Keep the dialog and tab open. Browser suspension can stop progress. Use checkpoint replaces the active sea with a paused copy. The latest one-minute or final checkpoint is saved separately from your manual save.
3. Inspect the Observatory. A large allocation gap means that two cells in an attached group allocate resources differently. A single observation cannot determine whether these differences are stable or beneficial.
4. Save the world in **Worlds**. Flip one experiment control and compare with the saved starting state. Blocking attachment severs bonds on the next tick. Re-enabling it allows new attachments.
5. For a live run use 1×, 2× or 5×. The foreground clock pauses in hidden tabs and open dialogs. Space pauses when the page body has focus. Tap cells, drag to pan, scroll to zoom, or use the camera buttons.

## What counts as a cycle?

At 20 ticks per second the observer follows connected cells. After at least three seconds together, a split must yield at least two fragments each retaining two or more members. Within 30 seconds, at least two fragments must simultaneously exceed their respective starting sizes with newborn cells, after persisting at least three seconds without splitting again. A descendant repeating this test increases depth. The observer never determines who reproduces. Allocation differences and regrowth alone cannot establish functional specialization or evolutionary individuality.

## Long experiments

Each world ran until extinction or 72,000 ticks (one simulated hour). The first panel used seeds 42, 71, 113, 937 and 7281. The follow-up compared the full model with closed channels on seeds 2001 through 2010. Totals cover 25.83 simulated hours. Counts are clustered by world and exposure varies.

| Panel and disabled mechanism | Reached 1 h | Splits | Paired regrowth | Worlds with regrowth | Max depth | Largest group |
|---|---:|---:|---:|---:|---:|---:|
| Initial, none (0) | 3/5 | 35 | 2 | 1 | 1 | 20 |
| Attachment (4) | 3/5 | 0 | 0 | 0 | 0 | 0 |
| Bond transport (64) | 3/5 | 413 | 34 | 5 | 2 | 60 |
| Developmental feedback (128) | 3/5 | 51 | 1 | 1 | 1 | 17 |
| Follow-up, none (0) | 7/10 | 68 | 5 | 2 | 1 | 10 |
| Follow-up, bond transport (64) | 3/10 | 221 | 14 | 5 | 1 | 17 |

Closing channels leaves proximity exchange available. These worlds had more split and regrowth events but fewer survivors in the follow-up. Seed 7281 alone contributed 28 of the initial 34 closed-channel events. Its lineage 150 passed twice in succession. An 11-cell group broke into 7 and 4, regrowing to 9 and 6. One branch later split into 8 and 3, regrowing to 13 and 5. Neither break involved a death. The entire world subsequently died out at tick 22224. No full-model lineage passed twice. This is a rare candidate life cycle. Adaptive multicellularity remains an open question.

[Initial CSV](long.csv) · [Follow-up CSV](follow.csv) · [Initial events](cycles.json) · [Follow-up events](follow-cycles.json) · [Split details](trace.json) · [Recorded frames](lineage.json)

Event arrays give split tick, confirmation tick, founder, source group, depth and regrown group IDs. Group IDs are local to a run. The older pilot.csv is historical.

## Reproduce

Serve the directory over HTTP using python3 -m http.server 8111. The shipped core.wasm is ready to run. Use a recent Node.js with worker threads. Set JOBS to adjust concurrency (default 5).

```sh
rustup target add wasm32-unknown-unknown
rustc --edition 2021 --target wasm32-unknown-unknown -O --crate-type cdylib -C strip=symbols engine.rs -o core.wasm
node --test test.mjs
node experiment.mjs > results.txt
node assays.mjs > assays.csv
node long.mjs cycles.json > long.csv
node long.mjs follow-cycles.json --follow > follow.csv
node trace.mjs lineage.json > trace.json
```

The verification workflow checks both engine builds, desktop and mobile Chrome, short experiments and the recorded sequence. Long panels run separately.
