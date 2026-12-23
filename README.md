# PRIMORDIA

[Play in your browser](https://saridakisstamatischristos.github.io/PRIMORDIA/)

A procedural artificial-life game. Observe a microscopic sea, split habitats and steer the survival of four founding lineages.

## Play

- **Sandbox** starts immediately. Pause with Space or the playback button. Drag to pan, scroll or use + and − to zoom. Click the percentage to reset.
- **New world → Daily trial** gives every player the same UTC seed. Keep three lineages through 120 simulated seconds and two climate shocks. Spend up to eight interventions.
- **Inspect** a cell to read its traits, clone it or export its DNA. **Bloom** adds food. **Seed** adds eight cells. **Divide** toggles a barrier. **Impact** clears a local area.
- **Worlds** offers one manual IndexedDB save slot, seed links and portable JSON snapshots. Gzip compression uses browser streams where available. Imported snapshots become sandboxes. Save before closing. Background tabs do not simulate elapsed time.

## Model

The engine advances at 20 fixed steps per simulated second. The initial 163 cells can reproduce up to a 3,000-cell cap. Local spatial buckets restrict searches. Each cell has eleven inherited values, including the weights of a tiny recurrent steering network. Selection acts through energy costs, predation, fertility, food and temperature. Hunting is an inherited threshold behavior and Ember starts as a predator. Colors track ancestry, not inferred species. This is a game model without claims of biological accuracy, language or multicellularity.

## Run and test

Serve the repository root with `python3 -m http.server 8000` and open http://localhost:8000. Run `node --test test.mjs` with Node 22 or newer. No runtime dependencies or build step. GitHub Pages serves the root of main. Increment the cache name in sw.js with each asset update. Offline use requires a successful first load and service worker installation.
