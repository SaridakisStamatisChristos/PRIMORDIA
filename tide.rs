// Physical habitat and lineage probes for the estuary. Never consult group
// age, family identity, or observer scores to decide a cell's fate.
const ESTUARY: u32 = 128;
const CALM: u32 = 256;
const RAPID: u32 = 512;

fn rock(i: usize, seed: u32) -> bool {
    let v = (i as u32).wrapping_mul(2654435761) ^ seed.wrapping_mul(2246822519);
    (v ^ (v >> 16)) % 7 == 0
}

impl World {
    fn surge(&self) -> bool {
        self.mask & ESTUARY != 0
            && self.mask & CALM == 0
            && self.tick % (if self.mask & RAPID != 0 { 53 } else { 137 }) < 7
    }

    fn anchors(&self, i: usize) -> bool {
        self.mask & ESTUARY != 0
            && rock(i, self.seed)
            && self.cells[i]
                .as_ref()
                .is_some_and(|c| c.dna.grip + c.mem[2] > 4)
    }

    // Incoming seawater carries slowly digestible particles. Released
    // carbon belongs to the field and can be consumed by unrelated cells.
    fn water(&mut self) {
        let flow = (self.tick / 70 % 4) as usize;
        let high = self.surge();
        let old = self.silt;
        for i in 0..N {
            let j = if high { near(i, flow ^ 2) } else { i };
            let feed = if high && j == i { 90 } else { old[j] };
            let enzyme = self.cells[i]
                .as_ref()
                .map_or(0, |c| (c.dna.enzyme + c.mem[1]).clamp(0, 64) / 5);
            let released = enzyme.min(feed);
            self.silt[i] = (feed - released + i32::from(self.tick % 5 == 0)).min(100);
            self.grid[i][5] += released;
            self.released += released as u32;
        }
    }

    fn tagged_counts(&self) -> (usize, usize) {
        let mut count = 0;
        let mut groups = BTreeSet::new();
        for c in self.cells.iter().flatten().filter(|c| c.tag) {
            count += 1;
            if c.b != 0 {
                groups.insert(c.body);
            }
        }
        (count, groups.len())
    }
    fn mark(&mut self, body: u32) {
        for c in self.cells.iter_mut().flatten() {
            c.tag = c.body == body
        }
    }
}

#[cfg(not(target_arch = "wasm32"))]
fn probe(w: &World, id: u32) -> Vec<u64> {
    let mut result = vec![
        w.tick as u64,
        id as u64,
        w.obs.prev.iter().find(|x| x.0 == id).unwrap().1.size as u64,
    ];
    for release in [false, true] {
        let mut q = w.clone();
        q.mark(id);
        q.isolate = release;
        let mut exposure = 0;
        let mut peak = 0;
        for _ in 0..600 {
            q.step();
            let (n, g) = q.tagged_counts();
            exposure += n as u64;
            peak = peak.max(g);
            if n == 0 {
                break;
            }
        }
        let (n, g) = q.tagged_counts();
        result.extend([exposure, n as u64, g as u64, peak as u64]);
    }
    result
}

#[cfg(not(target_arch = "wasm32"))]
fn estuary(panel: usize, seed: u32, target: u32) {
    let mask = ESTUARY | [CALM, 0, RAPID][panel / 2] | if panel % 2 == 1 { SOLO } else { 0 };
    let mut w = World::new(seed, mask, Genome::plain());
    let mut sample = None;
    let mut peak_tick = 0;
    while w.alive > 0 && w.generation < target && w.tick < target * 70 {
        let before = w.obs.depth;
        w.step();
        if w.obs.depth > before {
            peak_tick = w.tick;
        }
        if panel % 2 == 0 && w.tick >= 1000 && sample.is_none() {
            if let Some(&(id, _)) = w
                .obs
                .prev
                .iter()
                .filter(|(_, b)| b.age >= 5 && b.size >= 4 && b.root != 0)
                .min_by_key(|x| x.0)
            {
                sample = Some(probe(&w, id));
            }
        }
    }
    let o = &w.obs;
    let mut row = vec![
        panel as u64,
        seed as u64,
        mask as u64,
        w.tick as u64,
        w.generation as u64,
        w.alive as u64,
        w.births as u64,
        w.washed as u64,
        w.released as u64,
        o.bonded,
        o.exposure,
        o.peak as u64,
        o.paired as u64,
        o.depth as u64,
        peak_tick as u64,
        digest(&w) as u64,
    ];
    row.extend(sample.unwrap_or_else(|| vec![0; 11]));
    println!(
        "DATA{}",
        row.iter()
            .map(|x| x.to_string())
            .collect::<Vec<_>>()
            .join(",")
    );
}

#[cfg(test)]
mod tide_tests {
    use super::*;
    #[test]
    fn masks_and_replay() {
        for mask in [ESTUARY, ESTUARY | SOLO, ESTUARY | CALM, ESTUARY | RAPID] {
            let mut a = World::new(8101, mask, Genome::plain());
            let mut b = a.clone();
            for _ in 0..500 {
                a.step();
                b.step();
            }
            assert_eq!(digest(&a), digest(&b));
            if mask & SOLO != 0 {
                assert_eq!(a.obs.bonded, 0);
            }
            if mask & CALM != 0 {
                assert_eq!(a.washed, 0);
            }
        }
    }
    #[test]
    fn label_is_passive() {
        let mut a = World::new(8101, ESTUARY, Genome::plain());
        a.step();
        let mut b = a.clone();
        b.mark(b.obs.prev[0].0);
        for _ in 0..200 {
            a.step();
            b.step();
        }
        assert_eq!(digest(&a), digest(&b));
    }
}
