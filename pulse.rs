const VARIED: u32 = 1 << 20;
const UNCAPPED: u32 = 1 << 21;
const RESPONSIVE: u32 = 1 << 22;

// Independent of the dynamics stream. Use distinct salts for mutation and lifespan.
fn mix9(id: u32, seed: u32) -> u32 {
    let mut x = id ^ seed.wrapping_mul(0x9e3779b9);
    x = (x ^ (x >> 16)).wrapping_mul(0x7feb352d);
    x = (x ^ (x >> 15)).wrapping_mul(0x846ca68b);
    x ^ (x >> 16)
}

fn modulation(a: &Cell, b: &Cell, mask: u32) -> i32 {
    if mask & RESPONSIVE == 0 { return 0; }
    let adjust = |c: &Cell| c.dna.response * (c.e - 70).clamp(-48, 48) / 48;
    (adjust(a) + adjust(b)) / 2
}

#[cfg(not(target_arch = "wasm32"))]
fn pulse(panel: usize, seed: u32, limit: u32) {
    assert!(panel < 12);
    let mask = REEF | [0, VARIED, UNCAPPED][panel % 3]
        | if panel % 6 >= 3 { FAST } else { 0 }
        | if panel >= 6 { RESPONSIVE } else { 0 };
    let mut w = World::new(seed, mask, Genome::plain());
    let mut assay = vec![0u64; 11];
    while w.tick < limit && w.alive > 0 {
        w.step();
        if w.obs.intact_tick == w.tick {
            assay = probe(&w, w.obs.intact_id);
        }
    }
    let o = &w.obs;
    let mut row = vec![panel as u64, seed as u64, mask as u64, w.tick as u64,
        w.generation as u64, w.alive as u64, w.births as u64, o.splits as u64,
        o.paired as u64, o.depth as u64, o.intact_splits as u64,
        o.intact_pairs as u64, o.intact_max as u64, digest(&w) as u64];
    row.extend(assay);
    println!("DATA{}", row.iter().map(u64::to_string).collect::<Vec<_>>().join(","));
}

#[test]
fn response_is_local_and_bidirectional() {
    let mut a = Cell::new(1, Genome::plain());
    let mut b = a.clone();
    a.e = 118;
    b.e = 22;
    assert_eq!(modulation(&a, &b, RESPONSIVE), 0);
    a.dna.response = 24;
    assert_eq!(modulation(&a, &b, RESPONSIVE), 12);
    assert_eq!(modulation(&a, &b, 0), 0);
    b.dna.response = 48;
    assert_eq!(modulation(&b, &a, RESPONSIVE), -12);
}
