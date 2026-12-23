# PRIMORDIA

[Play in your browser](https://saridakisstamatischristos.github.io/PRIMORDIA/)

A procedural artificial-life game. Observe a microscopic sea, split habitats and steer the survival of four founding lineages.

## Play

- **Sandbox** starts immediately. Pause with Space or the playback button. Drag to pan, scroll or use + and − to zoom. Click the percentage to reset.
- **New world → Daily trial** gives every player the same UTC seed. Keep three lineages through 120 simulated seconds and two climate shocks. Spend up to eight interventions.
- **Inspect** a cell to read its traits, clone it or export its DNA. **Bloom** adds food. **Seed** adds eight cells. **Divide** toggles a barrier. **Impact** clears a local area.
- **Worlds** offers one manual IndexedDB save slot, seed links and portable JSON snapshots. Gzip compression uses browser streams where available. Imported snapshots become sandboxes. Save before closing. Background tabs do not simulate elapsed time.

## Run a controlled experiment

[Start seed 42 with silent founders](https://saridakisstamatischristos.github.io/PRIMORDIA/?seed=42&silent=1), or check **Begin with silent, solitary cells** in New world. This sets all nine social genes to zero. Do not introduce outside DNA during a mutation-only experiment. Ordinary sandbox founders have random weights and no initial bonds.

Pause, save, then use **Interactions → Experiment controls** to block reception, transport or adhesion. Reload the save for a comparison. Breaking bonds is irreversible in that timeline. Daily trials keep all three mechanisms enabled.

- A blue strand is a parent–daughter attachment. Largest group counts connected cells including singletons. Oldest bond reports the age of a living edge.
- Cyan rings represent costly pulses. Sending counts cells whose combined output exceeds 0.05. Sensing counts cells whose absolute weighted input or directional response exceeds 0.01.
- Gold flashes indicate an outgoing transfer above 0.01 energy. The panel sums outgoing energy of surviving cells during the last tick. Recipients retain 92%.

## Model

The [Rust engine](engine.rs) executes 20 fixed steps per simulated second. Local spatial buckets restrict searches. The 163 founders can grow to 3,000 cells. Size, speed, thermal preference, hunting, sight and six recurrent steering weights are inherited. Nine additional genes control two emissions, two receptors, adhesion, transport and coupling to internal state. Signals travel up to 90 world units with distance attenuation and a one-tick delay. Their effects depend on the receiver. No channel is assigned a message.

A cell can lose energy to a nearby poorer cell. Shared resources can sustain attached descendants but also unrelated competitors. Both partners must express positive adhesion at division. Springs transmit movement, cost maintenance and can shear, allowing fragmentation. Death can split a network into independently growing fragments. Each cell retains its own neural state, energy, genes and reproduction. Selection operates through individual energy and survival. There is no group score or scripted social objective. Colors denote ancestry. Hunting is an inherited threshold behavior and Ember starts as a predator.

[Seeded observations](results.txt) cover 2,400 ticks per run or earlier extinction. Knockout 0 is the ordinary sandbox. Bits 1, 2 and 4 disable reception, transfer and attachment respectively. 7 combines all three. Silent runs start at zero with mutation enabled. Counts are descriptive. A signal changing a turn does not prove meaningful communication. Transfers can be costly mistakes. Physical clusters alone do not establish reproductive individuality or division of labor.

## Build and verification

The checked-in WASM runs without a server-side application. Serve the root with `python3 -m http.server 8000`. WebGL2 draws instanced textured quads. Devices without it use Canvas 2D. Old 11-value genomes receive nine neutral entries. The old simulation rules are not replayed.

```sh
rustup target add wasm32-unknown-unknown
rustc --edition 2021 --target wasm32-unknown-unknown -O --crate-type cdylib -C strip=symbols engine.rs -o core.wasm
node --test test.mjs
node experiment.mjs > results.txt
```

With Chrome and playwright-core installed, serve on port 8111 and run `node browser.mjs` to check desktop and phone layouts. GitHub Pages serves main. Increment the service worker cache version for every public update. Close existing tabs between releases to activate the updated worker.
