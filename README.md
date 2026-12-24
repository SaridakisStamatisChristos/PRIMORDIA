# PRIMORDIA 3.0

[Play the evolution sandbox](https://saridakisstamatischristos.github.io/PRIMORDIA/) · [Start silent seed 937](https://saridakisstamatischristos.github.io/PRIMORDIA/?seed=937&silent=1) · [Run data](results.txt) · [Paired trials](assays.csv)

Watch a microscopic sea evolve. The default world has 163 cells in four founding lineages. The nine social genes start at zero and the expandable controller starts empty. Colored shapes track ancestry. The four starting body types, inherited steering circuit, food targeting and predator mechanics are built in. There are no assigned social roles, group reward, communication vocabulary or intelligence score.

## First experiment

1. Open silent seed 937. Leave the environment untouched. Introducing a genome or changing a slider changes the experiment.
2. Open **Observatory → Accelerate evolution** and run three simulated minutes. A dedicated worker runs the copy as fast as the device permits. Keep the dialog and tab open. Browser suspension can stop progress. Use checkpoint replaces the active sea with a paused copy. The latest one-minute or final checkpoint is saved separately from your manual save.
3. Inspect the Observatory. A large allocation gap means that two cells in an attached group allocate resources differently. A single observation cannot determine whether these differences are stable or beneficial.
4. Save the world in **Worlds**. Flip one experiment control and compare with the saved starting state. Blocking attachment severs bonds on the next tick. Re-enabling it allows new attachments.
5. For a live run use 1×, 2× or 5×. The foreground clock pauses in hidden tabs and open dialogs. Space pauses when the page body has focus. Tap cells, drag to pan, scroll to zoom, or use the camera buttons.

Blue threads show attachment. Cyan rings mark outgoing signal strength and gold dots mark energy sent. Bloom adds food, Seed releases eight cells, Divide toggles a barrier, and Impact clears a circle. Daily trials allow eight actions and require three surviving lineages at 120 simulated seconds. Experiment controls are disabled during trials.

## Seven changes

| Mechanism | What the simulation does |
|---|---|
| Neural topology | Each extra recurrent neuron reads two sensors or previous activations and drives a weighted output. State is private to each cell. Wiring can change at birth. |
| Variable genome | Twenty inherited base values plus a variable sequence of seven-value records. Mutation adds, duplicates, rewires, deletes and adjusts genes. Deletions repair affected addresses. Genome growth costs energy. The controller has no preset neuron ceiling. Available memory and biological costs still constrain growth. |
| Functional differentiation | Neural activity changes a persistent allocation state. Higher allocation increases nutrient uptake and raises the division threshold. Other outputs can accelerate detoxification, adjust propulsion and change attachment or transfer. All cells use the same rules. |
| Chemistry | A 24 × 18 grid diffuses nutrients and waste. Feeding, metabolism and death release waste. Decay and cellular processing return part to the nutrient pool. Waste carries a local cost. The rift blocks diffusion. External food continues to enter, so this is an open system. |
| Genealogy | Biological parent ID and founder ID persist independently of bonds. The inspector shows five recent IDs. A rolling 8,192-entry birth log stores parentage, tick, generation and controller size. Older ancestors drop out while the founder ID remains. Divergence measures the largest mean absolute deviation of genes 5–19 from the first living family member, divided by the six-unit gene range. It does not classify species. |
| Extended runs | A module worker runs 1–1,440 simulated minutes per request. A second IndexedDB slot holds the newest lab checkpoint. One manual save, compressed snapshots and genome export/import remain available. V1 and V2 saves migrate as new ancestry baselines with current rules. |
| Observatory | Thresholds checked once per simulated second flag candidates. For each new event, live sandbox and batch modes fork a 200-tick pair from the same state and disable the corresponding mechanism in one copy. Copies cannot modify the original. Results appear in the session after using the batch checkpoint. Findings persist in saves, paired summaries are transient. |

The sensor set includes energy, internal memory, bearing, proximity, incoming signal, attachment, nutrient level, waste, horizontal nutrient gradient, age, temperature and a constant. Outputs modulate steering, thrust, division, transfer, two pulses, adhesion, allocation and detoxification. Signals attenuate over 90 units with one tick of delay. Transfer loses 8%. Daughter attachment requires positive effective adhesion at division. Tension, death or a rift can fragment networks.

## Reproducible experiments

[Final observations](results.txt) are CSV. Five silent seeds ran for 3,600 ticks each, with all mechanisms enabled and with each of six mechanisms disabled separately. A final uninterrupted seed 42 run was scheduled for 36,000 ticks or extinction. The [pilot](pilot.csv) used an earlier random stream with overlapping mutation draws. It is archived separately and excluded from the following figures.

| Disabled bit | Mechanism disabled | Worlds alive at 180 s | Mean population over time | Total births |
|---:|---|---:|---:|---:|
| 0 | None | 5/5 | 154.25 | 6,006 |
| 1 | Signal reception | 5/5 | 156.28 | 6,382 |
| 2 | Energy transfer | 5/5 | 150.20 | 6,414 |
| 4 | Attachment | 5/5 | 163.97 | 6,953 |
| 8 | Structural mutation | 5/5 | 150.79 | 6,257 |
| 16 | Local chemistry | 4/5 | 140.54 | 4,985 |
| 32 | Variable allocation | 4/5 | 136.63 | 5,745 |

The population mean divides cell-ticks by 18,000 per condition, including zero after extinction. Neural peaks, allocation gaps and divergence are sampled at one-second intervals. Group size and bond age are tracked every tick. A sensing cell-tick requires absolute weighted reception or directional response above 0.01. Transfers sum outgoing amounts of cells surviving each tick. The five seeds are exploratory and matched by initial state. Divergent births and deaths change subsequent random draws.

All five full runs grew and pruned controllers. Groups reached 5–14 cells. Seed 937 reached an allocation gap of 0.6478. The extended seed 42 run reached 12 extra neurons, 19 attached cells and 5,902 births before extinction at tick 16,598 (829.9 seconds). Different peaks need not coincide. Attachment lowered average population across these five seeds. The evidence does not establish an adaptive communication protocol, reciprocal cooperation, permanent cell types or reproduction at the group level.

The [26 paired probes](assays.csv) clone the state at each first threshold crossing and compare 200 more ticks. In four of five reception probes the intact copy ended with more cells, but the full-duration population averages did not show a reception advantage. At 71 seconds in seed 937 the within-group allocation threshold triggered. Ten seconds later, the intact copy had 159 cells and 98 births versus 153 cells and 102 births with allocation frozen. These outcomes depend on the observation window.

## Development

Rust/WASM handles spatial sensing, mechanics, feeding, baseline steering, reproduction and fixed genes. JavaScript handles graph evolution and expression, chemistry, genealogy and experiments. WebGL2 renders instanced sprites with a Canvas fallback. There is no backend. Serve the repository root with `python3 -m http.server 8111`. Offline use needs one successful network load. Close older tabs to activate a new service worker.

```sh
rustup target add wasm32-unknown-unknown
rustc --edition 2021 --target wasm32-unknown-unknown -O --crate-type cdylib -C strip=symbols engine.rs -o core.wasm
node --test test.mjs
node experiment.mjs > replica.csv
diff -u results.txt replica.csv
node assays.mjs > paired.csv
diff -u assays.csv paired.csv
```

Use Node 22+ and Chrome with playwright-core for `node browser.mjs` while the local server is running. Increment the cache name in sw.js with each release. The browser caps snapshot imports at 64 MB and direct DNA imports below 4,096 extra neurons. Population is capped at 3,000 cells.
