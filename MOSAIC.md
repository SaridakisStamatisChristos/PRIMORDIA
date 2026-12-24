# PRIMORDIA 7.0 · Mosaic

[Play](https://saridakisstamatischristos.github.io/PRIMORDIA/?mosaic=9101) · [Start full seed 9142](https://saridakisstamatischristos.github.io/PRIMORDIA/?mosaic=9142) · [Results CSV](mosaic.csv) · [Native experiment](https://github.com/SaridakisStamatisChristos/PRIMORDIA/actions/runs/51566692207) · [6.1 and earlier](ESTUARY.md)

**All 300 worlds reached peak cellular generation 1,000.** The full model's longest branch repeated split and regrowth six times. The control with the new exchange channels disabled reached eight. No run reached the unchanged persistence criterion of 20 consecutive cycles. Repeated regrowth and resource flow alone do not establish adaptive multicellularity.

## Explore the simulation

Open **7.0 results** to choose a condition and seed. **Run to record** rebuilds the world from its initial state and stops at the first occurrence of its greatest cycle depth. Seed 9142 in the full model reaches depth six at tick 22,653. A run without confirmed regrowth goes to its final tick. Starting a record replaces the active world and the tab's checkpoint.

Choose **Habitat** to see the four regions. Select a site for its resources, developmental mark, polarity axis and group. Pool A, Pool B and Developmental mark map the new state variables. **Selection → Inspect** reports the latest and mean changes in inherited adhesion. **Compare adhesion** reconstructs the whole world and tracks the selected lineage with and without bonds for the next 600 ticks. Manual edits invalidate this comparison.

**Max** uses time-limited batches. **+10,000 ticks** stops precisely at the requested tick unless interrupted. Browser suspension or open dialogs pause progress. The earlier experiments remain available in [Estuary](https://saridakisstamatischristos.github.io/PRIMORDIA/?tide=1), [Basin](https://saridakisstamatischristos.github.io/PRIMORDIA/?world=6047) and [Classic](https://saridakisstamatischristos.github.io/PRIMORDIA/classic.html).

## Four changes

### Complementary metabolism

Each cell carries two reserves. Light limits A production. Producing B consumes minerals. A mutable allocation bias trades production capacity between them. Each reaction consumes one of each and supplies two energy units, with at most four reactions per tick. The pathway and channel capacity have upkeep costs. Bilateral channels move surplus along bonds simultaneously, with each edge limited to one quarter of donor reserves. Reserves split on division. Earlier respiration remains available, so solitary cells can still compete. Cells have no assigned roles or cooperation score.

### Developmental inheritance

Seven mutable parameters control allocation, exchange, responses to contact and internal state, feedback, division orientation and asymmetric inheritance. The parent and daughter receive different offsets to a persistent developmental mark. An inherited directional bias can steer subsequent divisions. A new observer compares the parent's size, edge count, bounding box up to axis swap and number of tips with each regrown fragment. Matching this descriptor is weaker than reproducing the exact body plan.

### Connected habitats

Sun shelf, mineral inlet, lagoon and deep vent occupy four contiguous quadrants on a 24 × 16 grid. The regions modify light, mineral supply, oxygen, heat and resource conversion. Mineral pulses alternate every 180 ticks. Cells move across boundaries, bonds span them and fields diffuse through them. Crossings count individual moves between regions, excluding births. Even inputs remove the four regional modifiers while retaining the underlying estuary gradients. Effective resource availability differs between treatments.

### Multilevel selection

At tick 100 and every 100 ticks thereafter, the observer records each living cell's basal adhesion allele and starting group. Single cells are groups of one. At the end of the window, count living descendants, including surviving starting cells, using the dividing parent's label. The observer never influences reproduction. Let A be the initial cell mean, B the mean of starting group means weighted by their final descendant counts, C the mean ancestral cell trait weighted by final descendant counts, and D the actual final cell mean.

| Contribution | Calculation |
|---|---|
| Between starting groups | B − A |
| Within starting groups | C − B |
| Transmission, including mutation and recombination | D − C |
| Net change | D − A |

Terms sum to net change within rounding. This describes selection on a cell trait across groups. It does not measure reproductive isolation or prove that a group has become an evolutionary individual. Collective reproduction is tracked separately through qualifying splits by depth and fragment regrowth. The 6.1 criterion is unchanged. A group aged at least five ticks with one founder label must split, and at least two fragments must simultaneously outgrow their starting sizes through new births after reaching age five, within 65 ticks. Mergers interrupt tracking.

## Results

Fifty matched seeds (9101–9150) per panel produced 38,898,696 births and 6,328 confirmed split and regrowth events. All worlds started with 36 solitary founders, neutral new genes and empty regulatory networks. The generation target refers to maximum cell descent depth. Seed matching fixes initial conditions, though later random draw sequences can diverge.

| Panel | Condition | Cycles | Median per world | Max depth | Intact wins / samples |
|---|---|---:|---:|---:|---:|
| S | Full | 1,178 | 20 | 6 | 10/50 |
| T | No A/B exchange | 1,711 | 19 | 8 | 10/50 |
| U | Reset new mark and orientation | 1,193 | 18 | 6 | 8/50 |
| V | Even regional inputs | 1,097 | 16 | 6 | 23/50 |
| W | No attachment | 0 | 0 | 0 | No eligible groups |
| X | No paired pathway | 1,149 | 22 | 4 | 19/50 |

Every full-model world showed some A/B exchange. Of 2,356 regrown fragments, 110 matched their parent's shape descriptor. There were 132 events beyond depth one. Across full worlds the mean per-window contributions were −0.049265 between groups, −0.001198 within groups and −0.008423 in transmission. Higher inherited adhesion was generally disfavored in this sample. The larger total event count without exchange was concentrated in some runs. That panel exceeded the full model on only 23 of 50 matched seeds.

The separate paired assay takes the first single-founder group aged at least five with at least four cells from tick 1,000 onward, breaking ties by lowest group ID. Both branches retain their surroundings. The cut branch disables bonding for marked cells and descendants only. An intact win requires more cumulative descendant cell-ticks over 600 ticks. In the full panel, six intact lineages and eleven cut lineages still had living cells at the endpoint. Across all panels 250 eligible groups were sampled. This early assay does not test the lifetime fitness of the deepest later branches.

## Reproduction and data

[World engine](world.rs) · [Mosaic mechanics and measurement](mosaic.rs) · [Browser comparisons](fork.mjs) · [Checks](verify7.mjs)

Serve the root over HTTP. The shipped WASM needs no build. Use a recent Node.js, Python 3.10+ and Rust for verification.

```sh
python3 -m http.server 8111
# In another terminal
rustc --edition 2021 -O --test world.rs -o /tmp/tests && /tmp/tests
rustc --edition 2021 -O world.rs -o /tmp/world
/tmp/world mosaic 0 9142 9142
python3 reproduce.py --panels STUVWX --jobs 4
node verify7.mjs --probes --all
rustup target add wasm32-unknown-unknown
rustc --edition 2021 -O -C strip=symbols --crate-type cdylib --target wasm32-unknown-unknown world.rs -o /tmp/rebuilt.wasm
```

The driver compares recorded CSV rows and resumes at completed world boundaries. Without a filter it includes historical campaigns. The native CLI takes panel index 0–5, first seed and last seed inclusive. CI checks the six WASM panels independently against native outputs.

In mosaic.csv, panels 0–5 correspond to S–X. Masks 1152, 3200, 5248, 9344, 1184 and 17536 select the respective rules. RecordTick is zero if there was no cycle. Digest is a deterministic state checksum. PoolTransfers counts absolute units of A and B moved. Offspring counts qualifying pieces and repeatCycles counts events beyond depth one. First through fourthPlus count events by depth. The sample columns give the initial tick, group and size followed by two blocks of descendant cell-ticks, final population, final group count and peak group count. All-zero sample fields mean no eligible group. The final four columns average the selection decomposition over complete windows.
