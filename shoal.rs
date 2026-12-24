// Pulsed drainage through a moving bed of pores. Only local material
// properties and mechanical links influence survival.
const SHOAL: u32 = 32768;
const DRY: u32 = 65536;
const FREE_SLIP: u32 = 131072;
const COUPLED: u32 = 262144;
const FAST: u32 = 524288;
const REEF: u32 = MOSAIC | ESTUARY | SHOAL;
const PANELS: [u32; 6] = [
    REEF,
    REEF | DRY,
    REEF | FREE_SLIP,
    REEF | COUPLED,
    REEF | SOLO,
    REEF | FAST,
];
#[derive(Clone, Default)]
struct Drain {
    pulses: u32,
    lost: u32,
    held: u32,
    stressed: u32,
}
fn period(mask: u32) -> u32 {
    if mask & FAST != 0 {
        10
    } else {
        16
    }
}
fn open_pore(seed: u32, episode: u32, i: usize) -> bool {
    // External disturbance has its own sequence, independent of births.
    let mut x = seed.wrapping_mul(0x9e3779b9) ^ episode.wrapping_mul(0x85ebca6b) ^ i as u32;
    x = (x ^ (x >> 16)).wrapping_mul(0x7feb352d);
    x = (x ^ (x >> 15)).wrapping_mul(0x846ca68b);
    (x ^ (x >> 16)) % 100 < 39
}
impl Cell {
    fn seam(&self, mask: u32) -> i32 {
        if mask & SHOAL == 0 || mask & COUPLED != 0 {
            return self.trait_at(0);
        }
        (self.dna.seam[0] + self.mem[0] / 2 + self.mark * self.dna.seam[1] / 64).clamp(-64, 64)
    }
}
impl World {
    fn drain(&mut self) {
        let every = period(self.mask);
        if self.mask & DRY != 0 || self.tick % every != 0 {
            return;
        }
        self.drainage.pulses += 1;
        let mut strength = [0i32; N];
        let mut pores = [false; N];
        for (i, c) in self.cells.iter().enumerate() {
            if c.is_none() {
                continue;
            }
            pores[i] = open_pore(self.seed, self.tick / every, i);
            if !pores[i] {
                strength[i] = 48
            }
        }
        // A support path loses strength across each joint. Synchronous passes
        // prevent scan order from changing the reach of a load path.
        if self.mask & FREE_SLIP == 0 {
            for _ in 0..3 {
                let prior = strength;
                for (i, x) in self.cells.iter().enumerate() {
                    if !pores[i] {
                        continue;
                    }
                    let c = x.as_ref().unwrap();
                    let mut edges = c.b;
                    while edges != 0 {
                        let j = near(i, edges.trailing_zeros() as usize);
                        edges &= edges - 1;
                        let other = self.cells[j].as_ref().unwrap();
                        let material = c.trait_at(2).min(other.trait_at(2));
                        let loss =
                            (14 - material / 6 + (c.stress - other.stress).abs() / 12).max(4);
                        strength[i] = strength[i].max(prior[j] - loss);
                    }
                }
            }
        }
        for i in 0..N {
            if !pores[i] {
                continue;
            }
            let c = self.cells[i].as_mut().unwrap();
            let load = 10 + c.radius(0) / 4;
            if strength[i] < load {
                self.drainage.lost += 1;
                self.lose(i);
            } else {
                self.drainage.held += 1;
                c.stress = (c.stress + load).min(90);
                self.drainage.stressed += load as u32;
            }
        }
    }
}
#[cfg(not(target_arch = "wasm32"))]
fn shoal(panel: usize, seed: u32, goal: u32) {
    let mask = PANELS[panel];
    let mut w = World::new(seed, mask, Genome::plain());
    let mut early = None;
    let mut late = None;
    let mut record = None;
    let mut tick = 0;
    let mut first20 = 0;
    let mut last_cycle = 0;
    while w.alive > 0 && w.generation < goal && w.tick < goal * 70 {
        let depth = w.obs.depth;
        let paired = w.obs.paired;
        w.step();
        if w.obs.paired > paired {
            last_cycle = w.tick
        }
        if w.obs.depth > depth {
            tick = w.tick;
            if w.obs.depth >= 20 && first20 == 0 {
                first20 = tick
            }
            // The first surviving fragment of the first new record. Sample without
            // touching the trajectory or random streams of the primary run.
            let id = w.obs.events[paired as usize..]
                .iter()
                .find(|e| e[3] == w.obs.depth)
                .unwrap()[4];
            record = Some(probe(&w, id));
        }
        if mask & SOLO == 0 {
            let slot = if w.generation >= goal / 2 {
                &mut late
            } else {
                &mut early
            };
            if w.tick >= 1000 && slot.is_none() {
                if let Some(&(id, _)) = w
                    .obs
                    .prev
                    .iter()
                    .filter(|(_, b)| b.age >= 5 && b.size >= 4 && b.root != 0)
                    .min_by_key(|x| x.0)
                {
                    *slot = Some(probe(&w, id))
                }
            }
        }
    }
    let o = &w.obs;
    let d = &w.drainage;
    let mut row = vec![
        panel as u64,
        seed as u64,
        mask as u64,
        goal as u64,
        w.tick as u64,
        w.generation as u64,
        w.alive as u64,
        w.births as u64,
        o.peak as u64,
        o.splits as u64,
        o.paired as u64,
        o.depth as u64,
        tick as u64,
        first20 as u64,
        last_cycle as u64,
        digest(&w) as u64,
        d.pulses as u64,
        d.lost as u64,
        d.held as u64,
        o.bonded,
        o.exposure,
        o.merges as u64,
        w.study.repeat as u64,
        w.study.offspring as u64,
    ];
    for a in [early, late, record] {
        row.extend(a.unwrap_or_else(|| vec![0; 11]))
    }
    let mut line = row.iter().map(|x| x.to_string()).collect::<Vec<_>>();
    for v in w.study.sums {
        line.push(format!("{:.8}", v / w.study.windows.max(1) as f64))
    }
    println!("DATA{}", line.join(","));
}
#[cfg(test)]
mod bed_tests {
    use super::*;
    #[test]
    fn support_needs_real_contact() {
        let mut w = World::new(900, REEF, Genome::plain());
        w.cells.fill(None);
        w.tick = 16;
        let i = (0..N)
            .find(|&i| i % W < W - 1 && open_pore(900, 1, i) && !open_pore(900, 1, i + 1))
            .unwrap();
        for j in i..=i + 1 {
            w.cells[j] = Some(Cell::new(j as u32 + 1, Genome::plain()))
        }
        let mut loose = w.clone();
        loose.drain();
        assert!(loose.cells[i].is_none());
        w.cells[i].as_mut().unwrap().b = 1;
        w.cells[i + 1].as_mut().unwrap().b = 4;
        let mut slip = w.clone();
        slip.mask |= FREE_SLIP;
        slip.drain();
        assert!(slip.cells[i].is_none());
        w.drain();
        assert_eq!(w.drainage.held, 1);
        assert!(w.cells[i].is_some());
    }
    #[test]
    fn no_birth_bonus() {
        let mut c = Cell::new(1, Genome::plain());
        assert_eq!(c.seam(REEF), 0);
        c.dna.seam[0] = 10;
        assert_eq!(c.seam(REEF), 10);
        assert_eq!(c.seam(REEF | COUPLED), 0);
    }
    #[test]
    fn independent_controls() {
        for mask in PANELS {
            let mut w = World::new(10101, mask, Genome::plain());
            for _ in 0..700 {
                w.step()
            }
            if mask & DRY != 0 {
                assert_eq!(w.drainage.pulses, 0)
            }
            if mask & (SOLO | FREE_SLIP) != 0 {
                assert_eq!(w.drainage.held, 0)
            }
            if mask & SOLO != 0 {
                assert_eq!(w.obs.peak, 0)
            }
        }
    }
}
