// The landscape, chemistry and inherited polarity are local. Only the census
// reads a lineage label. Disabling an effect retains its mutation draws.
const PATCH12: u32 = 1 << 27;
const EVEN12: u32 = 1 << 28;
// Twin interventions act on ancestry label 2 only. The rest of the world is untouched.
const TWIN_CUT: u32 = 1 << 29;
const TWIN_MUTE: u32 = 1 << 30;
// Convex returns. A cell splitting effort evenly makes 6 units of each reserve,
// a fully committed cell makes 24 of one. Pools count quarter units here. No cell is assigned a role.
const TRADE: u32 = 1 << 31;
fn supply12(i:usize, mask:u32, h:usize) -> (i32,i32) {
    if mask & PATCH12 != 0 {
        if (i%W/3+i/W/2)%2==0 {(6,0)} else {(0,6)}
    } else if mask & EVEN12 != 0 {(3,3)}
    else {([6,1,5,2,3][h],[1,6,2,5,3][h])}
}
const MOSAIC: u32 = 1024;
const NO_SWAP: u32 = 2048;
const RESET_MARK: u32 = 4096;
const UNIFORM: u32 = 8192;
const NO_PATH: u32 = 16384;
const MODES: [u32; 6] = [0, NO_SWAP, RESET_MARK, UNIFORM, SOLO, NO_PATH];
fn region(i: usize) -> usize {
    usize::from(i % W >= W / 2) + 2 * usize::from(i / W >= H / 2)
}
fn habitat(i: usize, mask: u32) -> usize {
    if mask & UNIFORM != 0 {
        4
    } else {
        region(i)
    }
}
#[derive(Clone, Default)]
struct Study {
    flux: u64,
    converted: u64,
    crossings: u64,
    offspring: u32,
    repeat: u32,
    recurrent: u32,
    levels: [u32; 4],
    windows: u32,
    cohort: Vec<(usize, i32)>,
    sums: [f64; 4],
    last: [f64; 4],
}
impl Cell {
    fn develop(&mut self, mask: u32) {
        if mask & RESET_MARK != 0 {
            self.mark = 0;
            return;
        }
        let g = self.dna.program;
        let crowd = self.b.count_ones() as i32;
        let input = (g[2] * (crowd - 1) + g[3] * self.mem[0] / 16).clamp(-64, 64);
        self.mark = (self.mark * 15 + input) / 16;
        self.mem[1] = (self.mem[1] + self.mark * g[4] / 256).clamp(-64, 64);
    }
    // Allocation between the two reserves, from -48 (all B) to 48 (all A).
    fn effort(&self, mask: u32) -> i32 {
        (self.dna.program[0] + self.mem[1] + self.mark / 2 + self.tune(mask,2)).clamp(-48, 48)
    }
    fn provisions(&mut self, i: usize, mask: u32, t: &mut Tile) -> i32 {
        if mask & NO_PATH != 0 {
            return 0;
        }
        let h = habitat(i, mask);
        let bias = self.effort(mask);
        let (a, b) = if mask & TRADE != 0 {
            let yields = |x: i32| x * x * 24 / 9216;
            let b = yields(48 - bias).min(t[1] * 4);
            t[1] -= (b + 3) / 4;
            (yields(48 + bias).min(t[0] / 5), b)
        } else {
            let (ar,br)=supply12(i,mask,h);
            let b = ((48 - bias) * br / 96).min(t[1] / 2);
            t[1] -= b * 2;
            (((48 + bias) * ar / 96).min(t[0] / 40), b)
        };
        let scale = if mask & TRADE != 0 { 4 } else { 1 };
        self.pool[0] = (self.pool[0] + a).min(36 * scale);
        self.pool[1] = (self.pool[1] + b).min(36 * scale);
        let used = self.pool[0].min(self.pool[1]).min(4 * scale);
        self.pool[0] -= used;
        self.pool[1] -= used;
        used
    }
}
impl World {
    fn landscape(&mut self) {
        let wet = (self.tick / 180 % 2) as usize;
        for (i, t) in self.grid.iter_mut().enumerate() {
            let h = habitat(i, self.mask);
            t[0] = (t[0] + [24, -22, 14, -16, 0][h]).clamp(0, 255);
            t[1] = (t[1] + [0, 3, 1, 2, 1][h] + i32::from((h + wet) % 2 == 0)).min(255);
            t[2] = (t[2] + [7, -8, -6, 9, 0][h]).clamp(0, 255);
            t[4] = (t[4] + [4, 0, -5, 1, 0][h]).clamp(0, 255);
        }
    }
    fn exchange(&mut self) {
        if self.mask & (NO_SWAP | NO_PATH | CLOSED) != 0 {
            return;
        }
        let mut delta = [[0i32; 2]; N];
        let mut sent=[false;N];
        for (i, x) in self.cells.iter().enumerate() {
            let Some(a) = x else { continue };
            for d in 0..2 {
                if a.b & (1 << d) == 0 {
                    continue;
                }
                let j = near(i, d);
                let b = self.cells[j].as_ref().unwrap();
                if self.mask & TWIN_CUT != 0 && (a.root == 2 || b.root == 2) {
                    continue;
                }
                let valve = |c: &Cell| (c.dna.program[1] + c.mem[3] + c.tune(self.mask,1)).clamp(0, 64);
                let conduct = valve(a).min(valve(b));
                for k in 0..2 {
                    let amount = ((a.pool[k] - b.pool[k]) * conduct / 128)
                        .clamp(-b.pool[k] / 4, a.pool[k] / 4);
                    if amount>0 { sent[i]=true; }
                    if amount<0 { sent[j]=true; }
                    delta[i][k] -= amount;
                    delta[j][k] += amount;
                    self.study.flux += amount.unsigned_abs() as u64;
                }
            }
        }
        for (i, x) in self.cells.iter_mut().enumerate() {
            if let Some(c) = x {
                if self.mask & LOOM != 0 && sent[i] { c.exports|=1; }
                for k in 0..2 {
                    c.pool[k] += delta[i][k];
                }
            }
        }
    }
    // Non-overlapping windows. Each descendant inherits exactly one maternal
    // label. Decompose change in the mean basal adhesion allele into weighted
    // between-group selection, within-group selection and transmission.
    fn census_window(&mut self) {
        if self.tick % 100 != 0 {
            return;
        }
        let s = &mut self.study;
        if !s.cohort.is_empty() && self.alive > 0 {
            let mut sizes = [0i64; N];
            let mut traits = [0i64; N];
            let mut total = 0i64;
            for &(g, z) in &s.cohort {
                sizes[g] += 1;
                traits[g] += z as i64;
                total += z as i64;
            }
            let old = total as f64 / s.cohort.len() as f64;
            let mut group = 0.;
            let mut ancestor = 0.;
            let mut actual = 0.;
            for c in self.cells.iter().flatten() {
                let (g, z) = s.cohort[c.source];
                group += traits[g] as f64 / sizes[g] as f64;
                ancestor += z as f64;
                actual += c.dna.g[0] as f64;
            }
            let n = self.alive as f64;
            s.last = [
                group / n - old,
                (ancestor - group) / n,
                (actual - ancestor) / n,
                actual / n - old,
            ];
            for k in 0..4 {
                s.sums[k] += s.last[k]
            }
            s.windows += 1;
        }
        s.cohort.clear();
        for c in self.cells.iter_mut().flatten() {
            c.source = s.cohort.len();
            s.cohort.push((c.slot, c.dna.g[0]))
        }
    }
}
#[cfg(not(target_arch = "wasm32"))]
fn mosaic(panel: usize, seed: u32) {
    let mask = ESTUARY | MOSAIC | MODES[panel];
    let mut w = World::new(seed, mask, Genome::plain());
    let mut sample = None;
    let mut record = 0;
    while w.alive > 0 && w.generation < 1000 && w.tick < 70000 {
        let depth = w.obs.depth;
        w.step();
        if w.obs.depth > depth {
            record = w.tick
        }
        if w.tick >= 1000 && sample.is_none() && mask & SOLO == 0 {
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
    let s = &w.study;
    let o = &w.obs;
    let mut row = vec![
        panel as u64,
        seed as u64,
        mask as u64,
        w.tick as u64,
        w.generation as u64,
        w.alive as u64,
        w.births as u64,
        o.peak as u64,
        o.paired as u64,
        o.depth as u64,
        record as u64,
        digest(&w) as u64,
        s.flux,
        s.converted,
        s.crossings,
        s.offspring as u64,
        s.repeat as u64,
        s.recurrent as u64,
        s.windows as u64,
    ];
    row.extend(s.levels.map(|x| x as u64));
    row.extend(sample.unwrap_or_else(|| vec![0; 11]));
    let mut line = row.iter().map(|x| x.to_string()).collect::<Vec<_>>();
    for v in s.sums {
        line.push(format!("{:.8}", v / s.windows.max(1) as f64))
    }
    println!("DATA{}", line.join(","));
}
#[cfg(test)]
mod mosaic_tests {
    use super::*;
    #[test]
    fn conservation() {
        let mut w = World::new(1, MOSAIC, Genome::plain());
        w.cells.fill(None);
        let mut g = Genome::plain();
        g.program[1] = 64;
        for i in [1, W, W + 1, W + 2, 2 * W + 1] {
            w.cells[i] = Some(Cell::new(i as u32, g.clone()))
        }
        let c = w.cells[W + 1].as_mut().unwrap();
        c.pool = [36, 20];
        c.b = 15;
        w.cells[1].as_mut().unwrap().b = 2;
        w.cells[W].as_mut().unwrap().b = 1;
        w.cells[W + 2].as_mut().unwrap().b = 4;
        w.cells[2 * W + 1].as_mut().unwrap().b = 8;
        w.exchange();
        assert_eq!(w.study.flux, 56);
        assert_eq!(w.cells.iter().flatten().map(|c| c.pool[0]).sum::<i32>(), 36);
        assert_eq!(w.cells[W + 1].as_ref().unwrap().pool, [0, 0]);
    }
    #[test]
    fn decomposition_and_controls() {
        for effect in MODES {
            let mut w = World::new(9101, ESTUARY | MOSAIC | effect, Genome::plain());
            for _ in 0..1000 {
                w.step()
            }
            assert!(w.study.windows > 0);
            let [a, b, c, d] = w.study.sums;
            assert!((a + b + c - d).abs() < 1e-8);
            if effect == NO_SWAP || effect == SOLO {
                assert_eq!(w.study.flux, 0)
            }
            if effect == RESET_MARK {
                assert!(w.cells.iter().flatten().all(|c| c.mark == 0))
            }
            if effect == NO_PATH {
                assert_eq!(w.study.converted, 0)
            }
        }
    }
}
