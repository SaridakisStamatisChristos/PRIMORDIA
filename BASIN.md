# PRIMORDIA 5.0

[Open the basin](https://saridakisstamatischristos.github.io/PRIMORDIA/?world=6047) · [Replay family 30](https://saridakisstamatischristos.github.io/PRIMORDIA/?cycles=1) · [4.0 sandbox](https://saridakisstamatischristos.github.io/PRIMORDIA/classic.html) · [4.0 notes](CLASSIC.md)

**300 worlds, 42,855,196 births, zero 20-cycle lineages.** Three full-mechanism worlds reached three successive cycles. The campaign found repeated collective reproduction under an operational definition. It did not establish stable adaptive multicellularity.

## Explore

The default basin starts seed 6047 at tick zero. Mint cells are solitary. Violet cells are bonded. Gold segments connect neighbors. Inspect pauses at a site. Choose one of seven fields, add resources, remove a cell or start a controlled comparison. A checkpoint copies the whole live Rust state for this tab until restart or reload. Removing a cell clears active descent tracking. Edited runs are outside the campaign.

**Replay three cycles** starts a fresh, untouched world. It advances the same WASM simulation to tick 2623, highlights the continuing branch in gold, then pauses at tick 2726. The tap target follows a site. Use +1 for a single step. The archive button shows panel results and raw downloads. Earlier seed and replay links open the classic engine with its own saves and daily trials.

| Source group | Split | Fragments | Regrowth confirmed | Depth |
|---|---:|---|---:|---:|
| 6561 | 2628 | 6602 and 6604 | 2653 | 1 |
| 6604 | 2693 | 6742 and 6743 | 2705 | 2 |
| 6743 | 2722 | 6818 and 6819 | 2726 | 3 |

## Twelve changes

1. **Physical shielding.** A 24 × 16 lattice excludes overlap. A boundary grazer hits the first occupied site in its path. The piercing control hits every occupied site on that line, changing mortality as well as shielding.
2. **Tissue graph.** Four potential contacts per cell permit loops, fusions and breakage. Affinity, compatibility, elastic tolerance, tension and maintenance affect attachment.
3. **Seven fields.** Light, minerals, oxygen, waste, temperature, organic carbon and signal diffuse locally. Sources, sinks and seasonal replenishment create changing patches.
4. **Metabolism.** Cells allocate capabilities for carbon fixation, scavenging and respiration. Energy and stored carbon move through bilateral channels. Capabilities cost energy.
5. **Regulation.** Signed recurrent links connect four inherited internal states to one another and to local inputs. An empty circuit can acquire feedback, inhibition, rewiring and memory.
6. **Morphogenesis.** Directional radii, contraction, reserves, pressure, division orientation and current drag affect group structure. Shape is an effective radius on a grid. Components translate as units between bond changes. This is a coarse mechanical model.
7. **Life cycles.** Division thresholds, asymmetric allocation, orientation and detachment can vary. Individuals can disperse alone or in fragments. No scheduled group reproduction.
8. **Internal conflict.** Cells retain separate budgets, compete for space and resources and can mutate while bonded. Channels can close, and mutations need not benefit neighbors.
9. **Ecology.** Seasonal minerals, light gradients, currents, storms, boundary predation, temperature and waste operate together. Grazers are environmental hazards with no evolving genome.
10. **Variable genomes.** Sixteen basal traits plus variable-length regulatory links. Duplication, deletion, weight changes, source rewiring, dormant zero weights and recombination with a bonded neighbor are possible. Circuit length costs energy. The set of sensors and four internal states are fixed.
11. **Observer.** Individual births and ancestry, graph turnover, regrowth, mixed metabolic activity, morphology and controlled descendant assays are recorded independently of survival decisions.
12. **Execution.** Shared integer Rust dynamics for native and WASM, WebGL2 field rendering with Canvas fallback, parallel headless campaigns, per-world result checkpoints and reproducible seed replay. Classic saves remain in the separate 4.0 engine.

## Campaign

[Reference CSV](reference.csv) · [5.0 CSV](campaign.csv) · [Native run](https://github.com/SaridakisStamatisChristos/PRIMORDIA/actions/runs/51529685949) · [Reference runner subset](https://github.com/SaridakisStamatisChristos/PRIMORDIA/actions/runs/51529550363)

| Panel | Condition | At target | Worlds with regrowth | Events | Max depth |
|---|---|---:|---:|---:|---:|
| A | 4.0 silent founders | 9/30 | 17 | 29 | 2 |
| B | Piercing predation | 29/30 | 29 | 292 | 3 |
| C | Uniform resource reset | 30/30 | 30 | 955 | 2 |
| D | No regulatory network | 29/30 | 29 | 279 | 2 |
| E | Fixed division threshold and symmetric state partition, random orientation | 30/30 | 30 | 632 | 3 |
| F | Suppress edits in bonded parents and disable recombination | 30/30 | 28 | 421 | 2 |
| G | Full | 50/50 | 45 | 440 | 2 |
| H | Independent replication | 49/50 | 49 | 523 | 3 |
| I | Extended | 17/20 | 20 | 317 | 3 |

A–F share seeds 5001–5030, G uses 5001–5050, H uses 6001–6050, I uses 7001–7020. A ran locally for seeds 5001–5017 and on GitHub for the rest. B–I ran natively on GitHub. All 300 reached the target or went extinct. Targets are maximum recorded cell descent depth, 1,000 for A–H and 10,000 for I. A peak is reached when one cell gets there. It is not a population-wide generation count. A uses the original 4.0 rules and observer, so absolute event rates are not directly comparable. Repeated events in one world are correlated.

### Reading the evidence

New founders have identical zero basal traits, no regulatory links and no bonds. An observed component has to persist for five ticks and have a single founder label before splitting. A merge of previously tracked groups interrupts descent. At least two fragments must each survive to age five, include a later newborn and simultaneously exceed their own initial sizes within 65 ticks. A singleton fragment is eligible. Fusion and rapid re-splitting can censor genuine cycles. A death can cause a split. The root label tracks the original parent line even after recombination.

M1–M3 are observations of connectivity, growth and candidate reproduction. The persistence criterion M4 was 20 consecutive cycles. No world passed. Sustained differences in net carbon production are a screening measurement for M5, not a demonstration of specialized functions. M6 would require a reproducible collective fitness advantage. M7 would require heritable response to selection over 100 cycles. Neither is established.

In 114 of 120 full-mechanism runs with paired regrowth, the observer sampled one cell from the first fragment at the first occurrence of the deepest chain. Each sample founded fresh worlds with 36 copies, with regulatory memory reset. Three matched seed environments per treatment ran for 300 ticks, including subsequent mutations. The four treatments used the original founder, the sampled genome, the sampled genome with adhesion disabled and the sampled genome with transfer closed. These short probes are separate from the 300 evolution worlds. No qualifying sample gives zero-filled assay columns.

| Treatment across 114 sampled G–I worlds | Cell births | Regrowth events | Cells alive at end |
|---|---:|---:|---:|
| Founder | 269,888 | 45 | 15,297 |
| Descendant | 255,319 | 137 | 16,514 |
| Descendant without adhesion | 294,278 | 0 | 21,152 |
| Descendant with channels closed | 257,277 | 154 | 16,464 |

In 113 of 114 comparisons, disabling attachment increased total cell births. This is a short-term cost signal. Cell births measure individual output, not collective fitness. The sampling rule favors successful fragments. A single genome cannot recreate a genetically mixed body. Separate common environments also omit direct competition. No claim of adaptive individuality follows from these probes.

### Data dictionary

Panel index 0–7 maps to B–I. Masks 1, 2, 4, 8 and 16 correspond to B–F. Masks 32 and 64 disable adhesion and bond transfer. Paired records count confirmed events. SingleRegrown counts qualifying fragments starting alone. Similar counts regrown pieces within one cell and one edge of the source size and bond count. MixedTicks is the longest within-group net carbon difference of at least three units. BondedTicks and cellTicks count cell exposures. Transport sums absolute energy and carbon transfers. MixedFounderEdges counts linked contacts across founders over time. Fingerprint is a deterministic state checksum for replay. RecordTick, recordRoot and networkSize describe the sampled record. Each assay triplet sums births, confirmed regrowth events and final cell counts over three runs.

## Reproduce

Serve this directory over HTTP using Python 3. Use a recent Node.js, Python 3.10+ and Rust with wasm32-unknown-unknown for rebuilds.

```sh
python3 -m http.server 8111
# In another terminal
node --test test.mjs
node verify5.mjs
rustc --edition 2021 -O --test world.rs -o /tmp/tests && /tmp/tests
python3 reproduce.py --panels H --seed 6047
python3 reproduce.py --panels ABCDEFGHI --jobs 4
rustup target add wasm32-unknown-unknown
rustc --edition 2021 -O -C strip=symbols --crate-type cdylib --target wasm32-unknown-unknown world.rs -o /tmp/rebuilt.wasm
node verify5.mjs /tmp/rebuilt.wasm
```

The Python driver checks recorded rows, caching completed worlds under .campaign by source digest. It does not resume a partially simulated world. For independent runs, compile world.rs as a native executable and pass panel index and inclusive first and last seed offsets, for example ./world 6 47 47. The supplied 5.0 build is tested against native seed 6047 at tick 31594.
